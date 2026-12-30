import {orbitView,OrbitControls,type OrbitView} from './outer';
import {separation,deltaV} from './separation';
import {recordings} from './recordings';
import * as T from 'three';
import { fromChair, sights } from '../gagarin-1961/seat';
import { wardrobe } from '../gagarin-1961/skins';
import { pad, type Look } from '../gagarin-1961/outdoors';
import { makeSky } from '../gagarin-1961/sky';
import { controls, description } from './controls';
import {Freedom,keys,ports,reflection,docks,type Eye} from './freedom';
import { ride } from './gaze';
import { indicators, decimal, source } from './indicators';
import { attribution } from './revolution';
import { contact, ease, frame, length as orbitLength, seatAt } from './route';
import { flight, g0, mu, radius, visViva } from './flight';
import { foley, soundtrack } from './foley';
import east from './kamchatka.bin?url&no-inline';
import './ui.css';

const label=(s:number)=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':');
const rest=():Look=>({yaw:0,pitch:0,zoom:1,side:false,walk:0,strafe:0});
export async function life(host:HTMLElement){
  document.title='«Восток» · Из кресла · 12 апреля 1961 года';
  const legacy=new URLSearchParams(location.search).has('e5');
  const lastLeg=!legacy&&location.hash==='#gagarin'?await import('../gagarin-spusk'):undefined;
  const length=orbitLength+(lastLeg?.end??0);
  const entry=orbitLength+(lastLeg?.start??0);
  const skip=!!lastLeg&&new URLSearchParams(location.search).get('view')==='spusk';
  const observe=new Freedom();
  let directed:Eye|undefined,showHull:OrbitView|undefined;
  const around=new OrbitControls();
  const preparation=performance.now();
  const root=document.createElement('section');root.id='life';
  root.innerHTML=`<div class="seal"></div><div class="focus"></div>
    <div class="radio" hidden></div>
    <nav hidden><button id="pause">Пауза</button><button id="audio">Звук</button>
    <select aria-label="Взгляд"><option>Смотреть по ходу</option>${[...sights,'Тумблеры','Руки','Часы','Глобус'].map(s=>'<option>'+s+'</option>').join('')}</select>
    <button id="calm" aria-pressed="false">Спокойнее · Z</button><button id="text" aria-pressed="true">Эфир · M</button><button id="suit">СК-1 · V</button><button id="inst">Приборы · I</button><button id="why">Почему?</button><button id="teach">Учителю · T</button><button id="help">?</button></nav>
    <div class="voyage" hidden>
      <button id="exterior">Наружу</button>
      <button id="section">Разрез</button><button id="peek">К стеклу</button>
      <button id="stage">Блок Е</button>
      <button data-height="-2.8">Сопла</button><button data-height="14">Баки</button><button data-height="31.6">Обтекатель</button>
      <button id="explore">Осмотреться</button><button id="home">В кресло</button>
      <button id="lamp" hidden>Убавить свет · L</button><button id="course">По ходу полёта</button><button id="mirror">Зеркало</button>
      <button data-port="0">Справа</button><button data-port="1">Взор</button><button data-port="2">Люк</button>
    </div>
    <div class="once" hidden></div>
    <div class="teacher" hidden><button data-at="0">Кресло</button><button data-at="120">Старт</button><button data-at="137">Подъём</button><button data-at="182">Свет</button><button data-at="257">Отсечка</button><button data-at="270">Виток</button><button data-at="357">Капля</button><button data-at="428">Рассвет</button>
    <input type="range" min="0" max="${length}" step=".05" aria-label="Время пути"><time></time></div>
    <button class="gate" hidden></button><button class="info" hidden></button>
    <article hidden aria-label="Приборы"></article><aside hidden role="dialog"></aside>
    <div class="card"><small>12 апреля 1961 · ${skip?'перед торможением':'Тюра-Там'}</small><h1>${skip?'Спуск':'Из кресла'}<br>«Востока»</h1>
      <p>${lastLeg?(skip?'Из кресла до первых шагов · реконструкция · 1 мин 58 с':'До первых шагов · 9 мин 46 с'):'Три главы · 8 минут'}</p><p>Ведите взгляд мышью или пальцем. ${skip?'Нажмите I для показаний или X при входе в атмосферу.':'Прикоснитесь к приборам. Когда услышите гул и увидите «Подъем!», ответьте клавишей связи.'}</p>
      <button id="begin" disabled>Готовим кабину…</button>
      <p><a style="color:inherit" href="?all&amp;view=short#gagarin-1961">Показ за четыре минуты</a></p></div>`;
  host.append(root);
  const get=<E extends HTMLElement=HTMLButtonElement>(q:string)=>root.querySelector<E>(q)!;
  const renderer=new T.WebGLRenderer({antialias:true});
  const gl=renderer.getContext() as WebGL2RenderingContext;
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Реконструкция. Пробел — пауза, К — связь, I — приборы, Т — учителю.');
  root.prepend(canvas);canvas.style.visibility='hidden';
  const inst=get('article'),intro=get('.card'),modal=get('aside'),gate=get('.gate'),radio=get('.radio'),info=get('.info'),nav=get('nav');
  const begin=get('#begin'),pause=get('#pause'),teacher=get('.teacher'),range=get<HTMLInputElement>('input'),select=get<HTMLSelectElement>('select');
  const seal=get('.seal'),focus=get('.focus');
  const resize=()=>renderer.setSize(innerWidth,innerHeight,false);
  resize();
  const [sky,people,bank,track]=await Promise.all([makeSky(renderer,window.__CHRONO_TEX??'tex/',east),wardrobe(),legacy?undefined:recordings(),
    lastLeg?.tape().catch(error=>{console.warn('Запись спуска не загрузилась',error);return undefined;})]);
  const outside=pad(people,ride),deck=controls(legacy);
  if(lastLeg)deck.rig.stopwatch=lastLeg.stopwatch;
  const chair=fromChair(renderer,sky,deck.rig);
  const down=lastLeg?.descent(root,renderer,sky,people,chair,deck,explain,wake);
  if(lastLeg){
    for(const [at,name] of lastLeg.chapters){
      const button=document.createElement('button');
      button.dataset.at=String(orbitLength+at);button.textContent=name;
      teacher.insertBefore(button,range);
    }
    if(!skip){
      const short=intro.querySelector('a')!,link=short.cloneNode() as HTMLAnchorElement;
      link.href='?all&view=spusk#gagarin';link.textContent='Начать со спуска';short.before(link,' · ');
    }
  }
  let inDescent=false,demo=false;
  let running=false,started=false,muted=false,waiting=false,returnToRun=false,dirty=true,requested=false;
  let armed=false,s=0,previous=0,wall=0,look=rest(),sight=-1,manual=false,held=false,inspect=-1;
  let sound:ReturnType<typeof foley>|undefined,ctx:AudioContext|undefined;
  const panel=get<HTMLElement>('.voyage'),notice=get<HTMLElement>('.once');
  const home=get('#home'),course=get('#course'),explore=get('#explore'),wrist=get('#mirror');
  const exit=get('#exterior'),cut=get('#section'),peek=get('#peek'),stage=get('#stage');
  const openings=panel.querySelectorAll<HTMLButtonElement>('[data-port]');
  const heights=panel.querySelectorAll<HTMLButtonElement>('[data-height]');
  const peak={triangles:0,calls:0};
  let exterior:ReturnType<typeof orbitView>|undefined;
  const prepareExterior=()=>exterior??=orbitView(renderer,sky,outside);
  let modeKey='',starHint=false;
  const full=()=>{if(!ctx){ctx=new AudioContext();if(bank||legacy)sound=foley(ctx,false,bank);}void ctx.resume();};
  function explain(title:string,body:string,links:string) {
    if(modal.hidden)returnToRun=running;
    running=false;sound?.silent();track?.stop();
    modal.innerHTML=`<button aria-label="Закрыть">×</button><small>Бортовой журнал</small><h2>${title}</h2><p>${body}</p><div>${links}</div><button class="go">К полёту</button>`;
    modal.hidden=false;
    for(const close of modal.querySelectorAll('button'))close.onclick=hide;
    wake();
  }
  function hide(){modal.hidden=true;running=returnToRun;previous=performance.now();wake();}
  const show=indicators(inst,explain);
  function lesson(){
    if(inDescent){down!.why();return;}
    if(s>=270){
      const {h,speed}=frame(s),r=radius+h;
      const g=1000*mu/(r*r), circular=Math.sqrt(mu/r);
      explain('Почему корабль не падает?',`Он всё время падает вместе с вами. Сейчас под вами ${decimal(h,1)} км. Относительно Земли скорость ${decimal(speed,3)} км/с, относительно её центра в инерциальной системе ${decimal(visViva(h),3)} км/с. За секунду вы отклоняетесь от прямой к Земле примерно на g/2 = ${decimal(g/2,2)} м. На таком расстоянии изгиб орбиты почти повторяет кривизну Земли. Для круга на этой высоте нужно v = √(μ/r) = ${decimal(circular,3)} км/с. Здесь r = 6371 + ${decimal(h,1)} км, μ = 398 600 км³/с², g = μ/r². Скорость немного меняется, потому что «Восток» идёт по эллипсу.`,source(163,110)+' · '+source(127,478));
      return;
    }
    if(s<120){
      const n=flight(119).g;
      explain('Почему рука тяжелеет?',`На каждый килограмм руки кресло и мышцы должны дать опору. На Земле F = mg₀ ≈ 9,81 Н. Через 119 с после старта нагрузка в модели ${decimal(n,2)} g. На тот же килограмм теперь приходится F = nmg₀ ≈ ${decimal(n*g0)} Н. Масса прежняя. В пять раз выросло усилие, чтобы удержать руку.`,source(127,477)+' · '+source(109,431));
    }else{
      const h=flight(688.3).h;
      explain('Почему всё плавает?',`При отделении высота ${decimal(h,0)} км. Земля всё ещё разгоняет корабль вниз. g = μ / (R + h)² = 398 600 / (6 371 + 181)² км/с² ≈ ${decimal(mu/(radius+h)**2*1000,2)} м/с². Рука и кресло падают вместе. Их относительное ускорение почти нуль. Нечему прижимать одно к другому.`,source(163,110)+' · '+source(127,478));
    }
  }
  let lastText='',calm=matchMedia('(prefers-reduced-motion: reduce)').matches,subtitles=true;
  // Optional, per-pass diagnostics. Measurements include submission and
  // driver stalls. The browser test measures whole animation callbacks.
  const profile:number[][]=[];
  const measure=new URLSearchParams(location.search).has('profile');
  let gpu=0;
  if(measure){
    const render=renderer.render.bind(renderer);
    let nested=false;
    renderer.render=(object,camera)=>{
      if(nested)return render(object,camera);
      nested=true;
      const stamp=performance.now();
      render(object,camera);
      gpu+=performance.now()-stamp;nested=false;
    };
  }
  function draw(){
    const stamp=measure?performance.now():0;
    gpu=0;
    if(down&&s>=entry){
      if(!inDescent){
        sound?.silent();observe.reset();around.reset();panel.hidden=true;modeKey='';
        get('#suit').hidden=true;lastText='';
      }
      inDescent=true;
      down.view(s-orbitLength,wall,calm,manual,demo,subtitles);
      const {calls,triangles}=renderer.info.render;
      peak.calls=Math.max(peak.calls,calls);peak.triangles=Math.max(peak.triangles,triangles);
      if(!teacher.hidden){range.value=String(s);get('time').textContent=label(s);}
      const title=running?'Пауза':'Продолжить';
      if(pause.textContent!==title)pause.textContent=title;
      if(!manual)track?.play(ctx,s-orbitLength,running&&!muted);
      dirty=false;return;
    }
    if(inDescent){inDescent=false;down?.leave();track?.stop();}
    const p=frame(s),f=deck.rig.state=deck.read(p,sight,wall,calm);
    const travel=around.view,out=showHull??travel?.out;
    const eye=deck.rig.eye=directed??travel?.eye??observe.eye;
    const pad=s<contact,available=pad||s>=266;
    // Looking through a closed pane is an optical aid only. Keep the
    // actual shutter setting, including when the user returns with H.
    if(travel?.eye&&!pad)f.right=1;
    const lamp=get('#lamp');
    lamp.hidden=legacy||s<seatAt||!!out;
    const low=deck.value(5)<.5;
    if(lamp.getAttribute('aria-pressed')!==String(low)){
      lamp.textContent=low?'Вернуть свет · L':'Убавить свет · L';
      lamp.setAttribute('aria-pressed',String(low));
    }
    if(!legacy&&running&&!out&&!low&&!starHint&&f.dark>.82){
      notice.textContent='Чтобы увидеть звёзды, убавьте свет · L';
      notice.hidden=false;starHint=true;
      window.setTimeout(()=>notice.hidden=true,4200);
    }
    const key=[legacy,started,s>=seatAt,pad,available,!!eye,!!eye?.free,!!out,!!directed,!!showHull,around.active,out?.block,out?.turn===1].join('.');
    if(modeKey!==key){
      modeKey=key;
      panel.hidden=legacy||!started||!!directed||!!showHull;
      home.hidden=!eye?.free&&!around.active;
      home.textContent=s<seatAt?'На площадку':'В кресло';
      explore.hidden=wrist.hidden=s<seatAt||!!eye?.free||around.active;
      course.hidden=(!eye&&!around.active)||s<seatAt;
      for(const b of openings)b.hidden=s<seatAt||around.active;
      exit.hidden=!available||around.active;
      exit.textContent=pad?'Ракета':'Наружу';
      const flying=out?.turn!==1;
      cut.hidden=flying||!!out?.block;
      cut.textContent=pad?'Под обтекатель':'Разрез';
      stage.hidden=peek.hidden=flying||pad;
      for(const b of heights)b.hidden=flying||!pad;
      panel.classList.toggle('away',!!eye||around.active);
    }
    if(out&&!showHull){
      const operation=pad?(out.cut>.5?'Закрыть обтекатель':'Под обтекатель'):(out.cut>.5?'Закрыть разрез':'Разрез');
      if(cut.textContent!==operation)cut.textContent=operation;
      const through=out.zoom>.5?'От стекла':'К стеклу';
      if(peek.textContent!==through)peek.textContent=through;
      const gap=separation(p.t);
      const label=out.block?'К кораблю':('Блок Е · ≈ '+Math.round(gap.distance)+' м');
      if(stage.textContent!==label)stage.textContent=label;
      cut.setAttribute('aria-pressed',String(out.cut>.5));
    }
    renderer.info.reset();
    get('#suit').hidden=s>=seatAt||!!out;
    const before=measure?performance.now():0;
    if(out)prepareExterior()(out,p,f);
    else if(s<seatAt)outside(renderer,look.side?10:s,look);
    else chair(90,look,sight,false);
    const after=measure?performance.now():0;
    const {calls,triangles}=renderer.info.render;
    peak.calls=Math.max(peak.calls,calls);peak.triangles=Math.max(peak.triangles,triangles);
    const {shock,kick}=p;
    const dx=calm?0:.20*p.chatter,dy=calm?0:.23*p.flex+.34*p.recoil+.15*kick;
    canvas.style.transform=`translate(${dx}%,${dy}%) scale(${1.004+(calm?0:.016*shock+.012*Math.abs(f.recoil))})`;
    seal.style.opacity=out?'0':String((1-(eye?.depart??Number(!!eye?.free)))*(.21+.79*ease(s,105,107)));
    focus.style.opacity=String(Math.min(.61,p.burden*(calm?.25:.55)+.04+.12*kick));
    const words=waiting||!subtitles||directed||showHull?undefined:p.words;
    if(lastText!==(words?.[4]??'')){
      lastText=words?.[4]??'';
      radio.innerHTML=words?`<small>${attribution(words)} · № 113 / ${words[2]}</small>${words[4]}`:'';
      radio.hidden=!words;
    }
    const light=deck.value(5)*.13+deck.value(3)*.052+deck.value(4)*.037;
    const entrance=waveOfLight(f.light);
    canvas.style.filter=s>=seatAt&&!out?`brightness(${(.655+light+.165*p.gap+.196*f.light+(calm?.16:.49)*entrance+.084*f.beam)*(1-.28*f.dark)})`:'none';
    show(p);
    gate.hidden=!waiting&&s<length;
    if(!gate.hidden)gate.innerHTML=waiting?'<small>Заря 1 · Подъем!</small>Связь &nbsp;·&nbsp; K':'<small>10:25:04,2 · Наддув ТДУ</small>Пройти ещё раз';
    const action=running?'Пауза':'Продолжить';
    if(pause.textContent!==action)pause.textContent=action;
    if(!teacher.hidden){range.value=String(s);get('time').textContent=label(s);}
    if(!manual)sound?.update(p,running&&!muted,.68+.32*deck.value(12),.22+.39*deck.value(7)+.39*deck.value(8),p.words?.[3]==='Кедр'?deck.value(0):deck.value(1));
    dirty=false;
    if(measure)profile.push([s,before-stamp,after-before-gpu,gpu,performance.now()-after,calls]);
  }
  const waveOfLight=(x:number)=>Math.sin(x*Math.PI);
  function resetLook(n=-1){look=rest();get('#suit').textContent='СК-1 · V';sight=n;select.selectedIndex=n+1;}
  function seek(t:number,preview=false){
    demo=false;down?.reset();track?.stop();sound?.silent();
    observe.reset();around.reset();showHull=directed=undefined;notice.hidden=true;started=true;intro.hidden=true;nav.hidden=false;
    armed=false;s=T.MathUtils.clamp(t,0,length);running=false;manual=preview;waiting=!preview&&s===contact;
    resetLook();deck.reset();info.hidden=true;modal.hidden=true;
    if(preview){wall=s;root.classList.remove('active');}
    previous=performance.now();draw();
  }
  function tick(ts:number){
    requested=false;
    const dt=Math.max(0,(ts-previous)/1000);previous=ts;wall+=dt;
    if(running){
      const next=Math.min(length,s+dt);
      if(s<contact&&next>=contact){s=contact;waiting=!armed;running=armed;armed=false;}
      else s=next;
      if(s===length)running=false;
      dirty=true;
    }
    if(around.active&&around.place.pad&&s>=contact){around.reset();observe.board();}
    if(observe.busy){observe.advance(dt);dirty=true;}
    if(around.busy){around.advance(dt,!observe.busy);dirty=true;}
    if(dirty||deck.busy)draw();
    if(running||deck.busy||observe.busy||around.busy)request(dt>.05);
  }
  // On a slow device avoid queueing another full-resolution cabin while
  // the previous view is still being drawn. Do not block the input thread
  // with finish() or a synchronous readback. The clock still advances by
  // elapsed time and every animation frame still renders the current view.
  function request(congested=false){
    if(requested)return;
    requested=true;
    const fence=congested&&gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(!fence){requestAnimationFrame(tick);return;}
    gl.flush();
    let delay=4;
    const ready=()=>{
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
        delay=Math.min(32,delay*2);
        window.setTimeout(ready,delay);
        return;
      }
      gl.deleteSync(fence);
      requestAnimationFrame(tick);
    };
    window.setTimeout(ready,delay);
  }
  function wake(){dirty=true;if(!requested)previous=performance.now();request();}
  let navTimer=0,tipTimer=0;
  function reveal(){
    root.classList.add('active');
    clearTimeout(navTimer);navTimer=window.setTimeout(()=>root.classList.remove('active'),2700);
  }
  function activate(id:number){
    if(!started||!modal.hidden)return;
    if(!legacy&&id===22&&observe.mode==='inside'){
      observe.rear=!observe.rear;
      detail('Окно люка','В учебном осмотре можно отвести шторку. Из кресла пилот не мог дотянуться до окна. '+source(128,487));wake();return;
    }
    if(id===5)notice.hidden=true;
    const transmit=id===15||id===16;
    const answer=waiting&&transmit;
    if(transmit&&s>=136.2&&s<contact)armed=true;
    if(answer){waiting=false;running=true;manual=false;full();}
    const note=deck.hit(id,(i,hz)=>{if(!muted)sound?.click(i,hz);});
    if(!answer&&!armed){
      inspect=id;info.hidden=false;
      info.innerHTML=legacy?`<b>${note.startsWith(description(id).title)?note:description(id).title+" · "+note}</b><span>Действие и источник</span>`:
        `<b>${description(id).title}</b><span>${note} · Подробнее</span>`;
      clearTimeout(tipTimer);
      // A paused lesson leaves time to read and open the source.
      if(running)tipTimer=window.setTimeout(()=>info.hidden=true,4300);
    }
    wake();
  }
  function study(){
    if(!started||s>=seatAt||!modal.hidden||around.active)return;
    const side=!look.side;
    resetLook();look.side=side;
    running=false;
    get('#suit').textContent=side?'Из глаз · V':'СК-1 · V';
    if(side){
      info.hidden=false;inspect=-1;
      info.innerHTML='<b>СК-1 · лестница к лифту</b><span>Статическая реконструкция · источники</span>';
    }else info.hidden=true;
    wake();
  }
  function play(){
    if(begin.disabled||!modal.hidden)return;
    if(waiting){activate(16);return;}
    if(look.side)study();
    manual=false;full();
    if(s===length)seek(skip?entry:0);
    if(!started){started=true;nav.hidden=false;intro.hidden=true;reveal();}
    running=!running;
    if(running)info.hidden=true;
    else clearTimeout(tipTimer);
    wake();
  }
  function teaching(){
    teacher.hidden=!teacher.hidden;root.classList.toggle('class',!teacher.hidden);
    if(!teacher.hidden){running=false;if(inDescent)down!.readings(true);else inst.hidden=false;}
    reveal();wake();
  }
  function view(n:number){
    if(inDescent){down!.choose(n);return;}
    around.reset();
    if(s>=seatAt){observe.reset();resetLook(n);notice.hidden=true;info.hidden=true;}
    wake();
  }
  let informed=false,readMore='';
  function detail(title:string,more:string){
    inspect=-2;readMore=more;info.hidden=false;
    info.innerHTML='<b>'+title+'</b><span>Подробнее</span>';
    clearTimeout(tipTimer);
    if(running)tipTimer=window.setTimeout(()=>info.hidden=true,5200);
  }
  function take(){
    observe.take(s,sight);
    if(sight!==-1||look.zoom!==1||look.pitch||look.yaw)resetLook();
  }
  function go(i:number){
    take();observe.focus(i);wake();
  }
  function toggleMirror(){
    around.reset();
    take();observe.lift();wake();
    if(observe.raised)detail('Зеркало СК-1','На парашюте Гагарин с помощью зеркала достал тросик клапана дыхания. Поднять руку на витке можно для осмотра. Отражается обычное лицо из набора проекта. Портрет ещё не установлен. '+source(127,484));
    else info.hidden=true;
  }
  function roam(){
    around.reset();
    take();observe.inspect();info.hidden=true;
    if(!informed){
      notice.textContent='Гагарин был пристёгнут, летаете вы.';
      informed=true;notice.hidden=false;window.setTimeout(()=>notice.hidden=true,4800);
    }
    wake();reveal();
  }
  let toldOutside=false;
  exit.onclick=()=>{
    if(around.active||s>=contact&&s<266)return;
    info.hidden=true;
    prepareExterior();
    if(s>=seatAt){
      roam();
      if(!observe.focus(0))return;
    }else{resetLook();observe.reset();}
    around.begin(s<contact,s>=seatAt);wake();reveal();
  };
  get('#lamp').onclick=()=>{if(!get('#lamp').hidden)activate(5);};
  cut.onclick=()=>{
    if(cut.hidden||!around.view?.out)return;
    info.hidden=true;
    around.cut();wake();reveal();
    if(!toldOutside&&!around.place.pad){
      toldOutside=true;
      detail('Разрез корабля','Вверху обитаемый шар с воздухом и креслом. Под ним баллоны, приборный отсек и внизу тормозной двигатель. Укладка и цвет условны. '+source(163,'113–114'));
    }
  };
  stage.onclick=()=>{
    const returning=around.place.block;
    around.stage();wake();reveal();
    if(returning){info.hidden=true;return;}
    detail('Блок Е','Модель после 09:18:28. Две орбиты от общего перигея. Ступень на '+deltaV.toLocaleString('ru')+
      ' м/с медленнее корабля. Это учебное допущение, реальная скорость расхождения не установлена. В программе отделение через 684,68 с. Время отчёта и программа '+source(308,728)+' · '+source(109,431));
  };
  peek.onclick=()=>{info.hidden=true;around.pane();wake();reveal();};
  for(const b of heights)b.onclick=()=>{info.hidden=true;around.lift(Number(b.dataset.height));wake();reveal();};
  home.onclick=()=>{around.reset();if(s<seatAt)observe.reset();else observe.board();notice.hidden=info.hidden=true;wake();reveal();};
  course.onclick=()=>view(-1);
  wrist.onclick=toggleMirror;explore.onclick=roam;
  for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-port]'))b.onclick=()=>go(Number(b.dataset.port));
  function readings(){if(inDescent)down!.readings();else inst.hidden=!inst.hidden;wake();}
  // Compile the hand at the rail, both hands at the rim, and the droplet
  // before the viewer can reach them. These views are behind the intro.
  // Scissor only the hidden screen, leaving the offscreen maps intact.
  renderer.setScissor(0,0,1,1);
  renderer.setScissorTest(true);
  if(down){
    for(const sample of [37,63,89,99.6]){
      down.view(sample,0,true,true,true);
      await new Promise(requestAnimationFrame);
    }
    down.leave();
  }
  // Bake the fixed shadow map while looking out, before the close view
  // that also draws every switch and both gloves.
  for(const t of [266,364,183,174,111,28,22,...(legacy?[]:[23.45,281,282]),20.55,12,10,7,0]){
    directed=t===281?{...reflection,free:false,mirror:1,back:0}:t===282?{...docks[3],free:true,back:1,mirror:0}:undefined;
    if(t===0)renderer.setScissorTest(false);
    s=t;look.side=t===10;draw();
    await new Promise(requestAnimationFrame);
  }
  s=0;
  if(skip){
    s=entry;manual=true;draw();manual=false;
  }
  canvas.style.visibility='visible';
  begin.disabled=false;begin.textContent='Начать со звуком';
  begin.onclick=pause.onclick=gate.onclick=play;
  get('#inst').onclick=readings;
  get('#teach').onclick=teaching;
  get('#why').onclick=lesson;
  get('#audio').onclick=()=>{muted=!muted;get('#audio').textContent=muted?'Без звука':'Звук';wake();};
  get('#help').onclick=()=>inDescent?down!.help():explain('В кресле','Мышь или палец поворачивает голову. Колесо приближает. Цифры 1–6 меняют взгляд, 0 возвращает его к ходу полёта. Коснитесь механизма, затем откройте его карточку. K — передача, пробел — пауза, I — приборы, T — режим учителя, Z — спокойный режим, M — убрать титры. На витке 3 удерживает взгляд в окне. Коснитесь карандаша, капли или планшета. Наклон и движение — W A S D, выше и ниже — R F. На телефоне один палец поворачивает голову, два пальца перемещают взгляд, разведение приближает. O — осмотреться, B — зеркало, H — в кресло, 0 — по ходу полёта. X — ракета до старта или наружный вид на витке, C — разрез. Вне корабля тяните мышью по кругу, колесом меняйте расстояние. Космонавт зафиксирован ремнями. Звуки кабины — замена из открытых записей. Время пути сжато. Показания между опорами рассчитаны.','Запись переговоров · '+source(113,'438–453')+'<br>Доклад · '+source(127,'476–485'));
  function switches(){
    get('#calm').textContent=calm?'Спокойно ✓ · Z':'Спокойнее · Z';
    get('#calm').setAttribute('aria-pressed',String(calm));
    get('#text').textContent=subtitles?'Эфир · M':'Без титров · M';
    get('#text').setAttribute('aria-pressed',String(subtitles));
  }
  switches();
  get('#calm').onclick=()=>{calm=!calm;switches();wake();};
  get('#text').onclick=()=>{subtitles=!subtitles;switches();wake();};
  get('#suit').onclick=study;
  info.onclick=()=>{
    if(inspect===-2){info.hidden=true;explain(info.querySelector('b')!.textContent!,readMore,'');return;}
    if(inspect<0){
      explain('Ступени к лифту','В хронике видна рука на поручне. Жест наверху, посадка костюма, свет и положение наблюдателя реконструированы. В шлеме обычная голова из набора проекта. Герметичные перчатки пилот надел уже в кресле.',
        '<a href="https://www.kosmonavtika.com/vaisseaux/vostok/missions/vostok1/photos/vostok1-90.jpg" target="_blank" rel="noopener">Снимок № 90</a> · <a href="https://www.kosmonavtika.com/videos/vostok1-v4.mp4#t=56" target="_blank" rel="noopener">00:56–01:06</a> · '+source(113,445));return;
    }
    const d=description(inspect);info.hidden=true;explain(d.title,d.detail,d.ref);};
  select.onchange=()=>{view(select.selectedIndex-1);select.blur();};
  range.oninput=()=>seek(+range.value);
  for(const el of teacher.querySelectorAll('button'))el.onclick=()=>seek(Number(el.dataset.at));
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(!modal.hidden){if(e.code==='Escape'||e.code==='Space'){e.preventDefault();hide();}return;}
    if(e.code==='Space'){e.preventDefault();play();return;}
    if(!started)return;
    if(inDescent){
      const d=down!;
      if(e.code==='KeyX')d.toggle();
      else if(e.code==='KeyH')d.choose(0);
      else if(e.code==='Escape')d.choose(-1);
      else if(e.code==='KeyI')readings();
      else if(e.code==='KeyT')teaching();
      else if(e.code==='KeyQ')d.why();
      else if(e.code==='KeyZ')get('#calm').click();
      else if(e.code==='KeyM')get('#text').click();
      else if(/^Digit[0-5]$/.test(e.code))d.choose(Number(e.code.slice(-1))-1);
      else if(keys.includes(e.code)){
        e.preventDefault();const i=keys.indexOf(e.code);
        d.turn([0,0,-.17,.17,0,0,0,0,-.17,.17][i]??0,[.15,-.15,0,0,.15,-.15,.15,-.15,0,0][i]??0);wake();
      }
      reveal();return;
    }
    if(!legacy&&e.code==='KeyL'){get('#lamp').click();return;}
    if(!legacy&&e.code==='KeyX'){exit.click();return;}
    if(!legacy&&around.active){
      if(e.code==='KeyH'){home.click();return;}
      if(e.code==='KeyC'){cut.click();return;}
      if(keys.includes(e.code)){
        e.preventDefault();
        const k=keys.indexOf(e.code);
        const [a,b,z]=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,1,0],[0,-1,0],[0,1,0],[0,-1,0],[-1,0,0],[1,0,0]][k];
        around.drag(a*.24,b*.24,z*.22);reveal();wake();return;
      }
    }
    if(!legacy&&!around.active&&s>=seatAt){
      if(keys.includes(e.code)){e.preventDefault();take();observe.held.add(e.code);wake();return;}
      if(e.code==='KeyO')roam();
      if(e.code==='KeyH')home.click();
      if(e.code==='KeyB')toggleMirror();
    }
    if(e.code==='KeyV')study();
    if(e.code==='KeyI')readings();
    if(e.code==='KeyT')teaching();
    if(e.code==='KeyK'&&s>=seatAt)activate(16);
    if(e.code==='KeyQ')lesson();
    if(e.code==='KeyZ')get('#calm').click();
    if(e.code==='KeyM')get('#text').click();
    if(e.code==='Escape')view(-1);
    if(/^Digit[0-9]$/.test(e.code))view(Number(e.code.slice(-1))-1);
  });
  let x=0,y=0,distance=0;
  const touch=new Map<number,T.Vector2>();
  const pair=()=>{
    const [a,b]=[...touch.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:a.distanceTo(b)};
  };
  addEventListener('keyup',e=>observe.held.delete(e.code));
  const release=()=>{touch.clear();held=false;observe.held.clear();};
  addEventListener('blur',release);
  canvas.onpointerdown=e=>{
    if(!started)return;
    touch.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
    held=true;x=e.clientX;y=e.clientY;distance=touch.size>1?100:0;canvas.setPointerCapture(e.pointerId);reveal();
  };
  canvas.onpointermove=e=>{
    if(manual&&!held)return;
    reveal();
    if(!held){
      canvas.style.cursor=!inDescent&&!around.active&&s>=seatAt&&deck.pick(e.clientX/innerWidth,e.clientY/innerHeight)>=0?'pointer':'grab';return;
    }
    const before=touch.size===2?pair():null;
    touch.get(e.pointerId)?.set(e.clientX,e.clientY);
    const dx=x-e.clientX,dy=e.clientY-y;
    distance+=Math.hypot(dx,dy);
    if(distance>4){
      if(inDescent){
        if(before)down!.zoom((before.r-pair().r)*4);
        else down!.turn(dx*2.3/innerHeight,dy*2.3/innerHeight);
      }else if(around.active){
        if(before){
          const after=pair();
          around.drag(3.7*(before.x-after.x)/innerHeight,2.15*(after.y-before.y)/innerHeight,
            2.8*(before.r-after.r)/innerHeight);
        }else around.drag(3.7*dx/innerHeight,2.15*dy/innerHeight);
      }else if(!legacy&&s>=seatAt){
        take();
        if(before){
          const after=pair();observe.thrust(8*(after.x-before.x),8*(before.y-after.y),12*(after.r-before.r));
        }else if(e.shiftKey||e.buttons===2)observe.thrust(-dx*9,-dy*9,0);
        else observe.turn(dx*2.25/innerHeight,dy*2.25/innerHeight);
      }else{
        look.yaw+=dx*.002/look.zoom;look.pitch=T.MathUtils.clamp(look.pitch+dy*.002/look.zoom,-1.45,1.45);
      }
      dirty=true;request();
    }
    x=e.clientX;y=e.clientY;
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointercancel=release;
  canvas.onpointerup=e=>{
    touch.delete(e.pointerId);
    if(touch.size){const v=[...touch.values()][0];x=v.x;y=v.y;distance=100;return;}
    held=false;if(distance>4)return;
    if(inDescent){
      if(down!.canReach()){
        const id=deck.pick(e.clientX/innerWidth,e.clientY/innerHeight);
        if(id>=0)activate(id);
      }
      reveal();return;
    }
    if(around.active){
      if(!around.view?.out||around.view.out.turn<1)return;
      if(around.place.pad)cut.click();
      else if(around.place.cut>.5)detail('Воздух и тяга','Воздух для дыхания оставался в герметичном шаре. Под ним приборы и ТДУ. Положение аппаратуры восстановлено приближённо. '+source(163,'113–114'));
      else if(!around.place.block)peek.click();
      return;
    }
    if(s<seatAt)return;
    const u=e.clientX/innerWidth,v=e.clientY/innerHeight;
    const hit=chair.object(u,v,deck.wrist());
    if(!legacy&&hit===3&&observe.mode!=='inside'){toggleMirror();return;}
    // The body, food pockets and radio are in front of the far wall.
    const id=observe.mode==='inside'&&hit>=4?-1:deck.pick(u,v);
    if(id>=0){activate(id);return;}
    info.hidden=true;
    if(!legacy){
      if(hit>=0&&hit<ports.length){
        go(hit);
        detail(['Правое окно','Оптический ориентатор','Окно люка'][hit],
          ['Издалека поле зрения мало. Попробуйте сместиться вдоль рамы.','В центре видна поверхность под кораблём, в кольце ищут горизонт.','За головой в крышке первого люка был ещё один иллюминатор.'][hit]+' '+source(127,'478–480, 482'));
      }
      if(observe.mode==='inside'&&hit>=4){
        if(hit===6&&!muted)sound?.click(5,560);
        if(hit===5&&!muted)sound?.click(26,280);
        go(hit===4?3:hit);
        detail(['Кресло и ремни','Укладка пищи','Блок связи'][hit-4],
          ['Даже в невесомости ремни давили на грудь. Фигура и лицо обобщены.','Гагарин принимал пищу и пил воду. Расположение тюбиков условное.','С Землёй работали по телефону и телеграфом. Внешний вид блока условный.'][hit-4]+' '+source(127,479));
      }
      if(hit<0&&observe.mode!=='inside'&&chair.pick(u,v)===1)view(1);
      return;
    }
    const n=chair.pick(u,v);view(n===sight?-1:n);
  };
  canvas.onwheel=e=>{
    if(inDescent){down!.zoom(e.deltaY);wake();return;}
    if(around.active){around.drag(0,0,e.deltaY*.0013);wake();reveal();return;}
    if(!legacy&&!around.active&&s>=seatAt){
      take();
      if(e.shiftKey||observe.mode==='inside')observe.thrust(0,0,-e.deltaY*1.51);
      else observe.zoom(Math.exp(e.deltaY*.001));
    }else look.zoom=T.MathUtils.clamp(look.zoom*Math.exp(-e.deltaY*.001),.68,2.7);
    dirty=true;request();
  };
  root.onpointermove=()=>{if(!manual)reveal();};
  nav.onpointerup=panel.onpointerup=()=>{if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();};
  addEventListener('resize',()=>{resize();wake();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;sound?.silent();track?.stop();wake();}});
  const direct=(t:number,eye?:Eye,out?:OrbitView)=>{
    started=true;intro.hidden=nav.hidden=teacher.hidden=info.hidden=modal.hidden=notice.hidden=true;
    manual=true;running=waiting=false;observe.reset();resetLook();s=wall=t;directed=eye;around.reset();showHull=out;draw();
  };
  const sample=(t:number,tour:boolean,show=false)=>{
    demo=tour;
    if(down&&show!==down.visible())down.readings(show);
    direct(t+orbitLength);
  };
  Object.assign(window,{__life:{direct,sample,hasTape:!!track,observe,around,profile,preparationMs:performance.now()-preparation,seek,peak,screen:deck.screen,pick:deck.pick,view,soundtrack:()=>soundtrack(bank),recorded:!!bank,
    get time(){return s;},get waiting(){return waiting;},get running(){return running;},
    get frame(){const {calls,triangles}=renderer.info.render;return {calls,triangles};},
    get settled(){return !dirty&&!deck.busy&&!around.busy;}}});
}
