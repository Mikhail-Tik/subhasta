import * as T from 'three';
import type {Wardrobe} from '../gagarin-1961/skins';
import type {Look} from '../gagarin-1961/outdoors';
import type {makeSky} from '../gagarin-1961/sky';
import type {fromChair} from '../gagarin-1961/seat';
import type {controls} from '../gagarin-zhizn/controls';
import {frame,ease,wave} from '../gagarin-zhizn/route';
import {clock} from '../gagarin-zhizn/flight';
import {aims} from '../gagarin-zhizn/gaze';
import {decimal,source,type Explain} from '../gagarin-zhizn/indicators';
import {ablating} from './fire';
import {field} from './field';
import {cabinAim,prepare} from './seat';
import {chapters,course,end,start,ejection,type ReturnState} from './course';
import './style.css';
export {end,start,chapters};
export {stopwatch} from './seat';

export async function tape(){
  const path=(window.__CHRONO_AUDIO??'audio/')+'foley/spusk/spusk.mp3';
  const response=await fetch(path);
  if(!response.ok)throw Error('Запись спуска '+response.status);
  const decoder=new OfflineAudioContext(2,1,48000);
  const buffer=await decoder.decodeAudioData(await response.arrayBuffer());
  let src:AudioBufferSourceNode|undefined,from=0;
  const stop=()=>{src?.stop();src=undefined;};
  function play(ctx:AudioContext|undefined,s:number,active:boolean){
    if(!ctx||!active||s>=end){stop();return;}
    if(src&&Math.abs(ctx.currentTime-from-s)<.27)return;
    stop();
    src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);
    from=ctx.currentTime-s;src.start(0,Math.max(0,s-start));
  }
  return {play,stop};
}

function rows(node:HTMLElement,explain:Explain){
  const log=document.createElement('article');
  log.hidden=true;log.setAttribute('aria-label','Приборы спуска');node.append(log);
  const info=[
    ['Москва','На часах в кабине московское время. Наддув в 10:25:04,2. Пилот засёк 40 с работы. До отсечки от наддува прошло 44 с.',source(308,'728, 730')+' · '+source(127,481)],
    ['Высота','До 7 км движение рассчитано с сопротивлением воздуха. Описание системы даёт 4 км для основного и 3 км для открытия запасного ранца.',source(172,'466–467, 471')],
    ['Скорость','До катапультирования показана скорость относительно вращающейся Земли. Под куполами показана средняя скорость снижения. Снос ветром неизвестен.',source(172,'463, 467')],
    ['Нагрузка','В модели n = F / (m g₀). Гагарин оценил пик выше 10 g. Врач сравнил изменения зрения с опытами при 12 g. Кривой перегрузок в этих листах нет. Удар при раскрытии не рассчитан.',source(127,482)+' · '+source(227,585)],
    ['Отсеки','Штатное разделение отменилось после отсечки по времени. По оценке пилота разделение произошло в 10:35, в отчёте в 10:36. Вероятно, сработали термодатчики.',source(127,481)+' · '+source(308,'728, 730–731')],
    ['Вращение','До 6°/с измерено по каналу тангажа. Пилот оценивал, как быстро проносилась Земля во «Взоре». Это разные наблюдения.',source(127,481)+' · '+source(308,730)],
    ['Посадка','Гагарин приземлился отдельно от корабля, на своём парашюте. ТАСС 12 апреля об этом не сообщил. В отчёте шар сел в 10:48, пилот в 10:53. В медицинской справке указано 10:55.',source(114,454)+' · '+source(308,728)+' · '+source(227,586)],
  ];
  const head=document.createElement('header');log.append(head);
  const items=info.map(([title,description,links])=>{
    const b=document.createElement('button');
    b.innerHTML='<span>'+title+'</span><b></b><i></i>';
    b.onclick=()=>explain(title,description,links);log.append(b);return b;
  });
  const statement=document.createElement('p');statement.className='landing-note';log.append(statement);
  return (q:ReturnState|undefined,visible:boolean)=>{
    log.hidden=!q||!visible;
    if(!q||!visible)return;
    const {s,h,speed,g,clock:time}=q;
    head.textContent=q.chapter[1];
    const descent=s>=ejection;
    const data=[
      [clock(time).slice(0,8),'Монтаж по № 113, 127, 308'],
      [h>=1000?decimal(h/1000)+' км':Math.round(h)+' м','Расчёт · № 172, с. 467, 471'],
      [decimal(speed)+' м/с',descent?'По вертикали · расчёт':'Расчёт · скорость над Землёй'],
      [s>=55&&s<94?'≈ 1 g':decimal(g)+' g',s>=55?'Без рывка раскрытия · модель':'Расчёт · пилот оценил пик выше 10 g'],
      [s<0?'Ориентация':s<12?'ТДУ':s<28?'Ожидание':'Разделены','10:35 у пилота · 10:36 в отчёте'],
      [s<12?'—':s<28?'≈ 30°/с':s<52?'Качка':'—',s>=12&&s<28?'Оценка пилота · тангаж до 6°/с':'№ 127, с. 481–482'],
      ['Смеловка','10:53 или 10:55 · № 308 и 227'],
    ];
    for(const [i,b] of items.entries()){
      b.hidden=i===6&&s<55;
      b.children[1].textContent=data[i][0];b.children[2].textContent=data[i][1];
    }
    statement.textContent=s<55?'Высоты и нагрузка между событиями реконструированы.':'О раздельной посадке в сообщении ТАСС 12 апреля не сказали. № 114, с. 454.';
  };
}

export function descent(root:HTMLElement,renderer:T.WebGLRenderer,sky:Awaited<ReturnType<typeof makeSky>>,
    assets:Wardrobe,chair:ReturnType<typeof fromChair>,deck:ReturnType<typeof controls>,explain:Explain,wake:()=>void){
  const get=<E extends HTMLElement=HTMLButtonElement>(q:string)=>root.querySelector<E>(q)!;
  const hud=document.createElement('div');
  hud.className='descent-bar';hud.hidden=true;
  hud.innerHTML='<button id="follow">По ходу</button><button id="dial">Доска</button><button id="scope-down">Взор</button><button id="window-down">Справа</button><button id="thermal">Наружу · X</button><button id="body">Перед собой · H</button>';
  root.append(hud);
  const line=document.createElement('div');line.className='descent-caption';root.append(line);
  const glow=document.createElement('div');glow.className='red-heat';renderer.domElement.after(glow);
  const data=rows(root,explain);
  const deckView=get('#dial'),scope=get('#scope-down'),port=get('#window-down'),outside=get('#thermal');
  const inst=get('article'),choices=get('select'),seal=get('.seal'),focus=get('.focus');
  let shown=false,external=false,manualAim:number[]|undefined,automatic=true,active=false,current=start;
  let fieldView:ReturnType<typeof field>|undefined,outer:ReturnType<typeof ablating>|undefined;
  const look:Look={yaw:0,pitch:0,zoom:1,side:false,walk:0,strafe:0};
  const clear=()=>{look.yaw=look.pitch=0;look.zoom=1;};
  function choose(n:number){
    external=false;clear();automatic=n<0;
    manualAim=n<0?undefined:aims[n]??aims[0];wake();
  }
  const fireTime=()=>current>=28&&current<54;
  const saved={...look};
  function toggle(){
    if(!fireTime())return;
    if(!external){Object.assign(saved,look);clear();}
    else Object.assign(look,saved);
    external=!external;wake();
  }
  const turn=(dx:number,dy:number)=>{
    if(automatic&&!external){
      if(current<55)manualAim=cabinAim(current);
      else {look.yaw=-lastYaw;look.pitch=lastPitch;}
      automatic=false;
    }
    look.yaw+=dx;look.pitch=T.MathUtils.clamp(look.pitch+dy,-1.553,1.553);
  };
  let lastYaw=0,lastPitch=0;
  deckView.onclick=()=>choose(1);scope.onclick=()=>choose(3);port.onclick=()=>choose(2);
  get('#follow').onclick=()=>choose(-1);get('#body').onclick=()=>choose(0);
  outside.onclick=toggle;
  const canvas=renderer.domElement;
  const coast=frame(480);
  const canReach=()=>current<ejection&&!external;
  function leave(){
    if(!active)return;
    active=external=false;automatic=true;clear();manualAim=undefined;
    get('.gate').hidden=choices.hidden=false;
    inst.hidden=!shown;glow.style.opacity='0';hud.hidden=line.hidden=true;data(undefined,false);
    sky.material.uniforms.tumble.value=0;
  }
  function reset(){automatic=true;external=false;manualAim=undefined;clear();}
  function view(s:number,wall:number,quiet:boolean,manual:boolean,demo=false,subtitles=true){
    current=s;
    const q=course(s),before=s<ejection;
    if(!active){
      active=true;shown=!inst.hidden;inst.hidden=true;
      choices.hidden=true;get('.radio').hidden=get('.info').hidden=get('.once').hidden=true;
    }
    if(!fireTime()&&external){external=false;Object.assign(look,saved);}
    const out=external||(demo&&s>=35&&s<40.25);
    if(out||!before)get('.info').hidden=true;
    const impact=wave(s,39.8,41.1,41.9,43.15);
    const intense=before&&!out;
    renderer.info.reset();
    if(out){
      outer??=ablating(sky);
      outer(renderer,q,look,quiet);
    }else if(before){
      const p=s<0?frame(480+s):coast;
      const f=deck.rig.state=deck.read(p,-1,wall,quiet);
      deck.rig.eye=undefined;
      prepare(q,f,manualAim??cabinAim(s),quiet);
      chair(90,look,-1,false);
    }else{
      fieldView??=field(assets);
      const gaze=fieldView(renderer,q,look,automatic,quiet);
      lastPitch=gaze.tilt;lastYaw=gaze.yaw;
    }
    const motion=quiet?0:q.jolt;
    canvas.style.transform='scale('+(1.002+.027*Math.abs(motion))+')';
    const flash=wave(s,53.94,54.18,54.57,55.61);
    canvas.style.filter='brightness('+(1+flash*(quiet?.19:.58)-(intense?.36*q.heat:0))+')'+
      (impact>.01&&intense&&!quiet?' blur('+(impact*1.33)+'px)':'');
    glow.style.opacity=String(intense?q.heat*(.88+.095*Math.sin(s*24)):0);
    seal.style.opacity=out?'0':String(.68*(1-ease(s,94,99)));
    focus.style.opacity=intense?String(.09+(quiet?.23:.78)*ease(q.g,1,9)):'0';
    hud.hidden=manual;
    deckView.hidden=scope.hidden=port.hidden=!before||out;
    outside.hidden=!fireTime();
    const text=out?'В кресло · X':'Наружу · X';
    if(outside.textContent!==text)outside.textContent=text;
    const hint=s< -7?'В кресле · мышью можно повернуть голову':
      s>=12.6&&s<16?'Разделения нет':s>=28&&s<30.7?'Отсеки разошлись':
      s>=31&&s<34.6&&!out&&!demo?'Взглянуть снаружи · X':
      out&&s>=35&&s<37.65?'Поток разворачивает шар тяжёлой стороной вперёд':
      out&&s>=37.65&&s<42?'Двигатель погасил около 130 м/с. Дальше тормозит воздух':
      s>=65&&s<68?'Под куполом можно смотреть кругом':
      s>=70&&s<74?'Тросик клапана зажат под ремнём':
      s>=83&&s<86?'Волга · Саратовская область':s>=102?'12 апреля 1961 · у Смеловки':'';
    if(line.textContent!==hint)line.textContent=hint;
    line.hidden=s>=end||!hint||!subtitles||manual&&!demo||demo&&hint.includes('можно');
    const gate=get('.gate');gate.hidden=s<end||manual;
    if(!gate.hidden)gate.innerHTML='<small>Смеловка · первые шаги</small>С начала';
    data(q,shown);
    return q;
  }
  const visible=()=>shown;
  const readings=(on=!shown)=>{shown=on;wake();};
  const zoom=(amount:number)=>{look.zoom=T.MathUtils.clamp(look.zoom*Math.exp(-amount*.001),.76,1.75);};
  function why(){
    explain('Что остановило корабль?',
      'Оценка для двигателя — 15,8 кН × 40 с / 4 725 кг ≈ 134 м/с. До входа оставалось больше 7 км/с. Сопротивление воздуха растёт с плотностью и квадратом скорости. Центр тяжести сдвинут, поэтому поток разворачивает шар тяжёлой стороной вперёд. Вращение и нагрев реконструированы.',
      source(127,'481–482')+' · '+source(308,'730–731')+' · <a target="_blank" rel="noopener" href="https://www.kosmonavtika.com/vaisseaux/vostok/tech/gen/gen.html">Н. Пилле, § 1–2</a>');
  }
  const help=()=>explain('На спуске',
    'Ведите взгляд мышью или пальцем. Колесо приближает. На клавиатуре 2 — доска, 3 — правое окно, 4 — «Взор». Когда отсеки разойдутся, X покажет шар снаружи. Повторное нажатие вернёт вас в кресло. Под куполом можно смотреть кругом. H — прямо перед собой, 0 — по ходу спуска. Пробел — пауза, Z — спокойнее, I — приборы, T — учителю. Время сжато. Движения рук и звуки реконструированы.',
    'Доклад · '+source(127,'480–484')+'<br>Технический отчёт · '+source(308,'728, 730–731'));
  return {leave,view,turn,zoom,choose,toggle,reset,visible,readings,why,help,canReach};
}
