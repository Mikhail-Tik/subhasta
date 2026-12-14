import {styles} from './styles.mjs';
import {createStage} from './stage.mjs';
import {createJourney,datePair,JOURNEY_PREFIX,crossing} from './journey.mjs';
import {streetSound} from './sound.mjs';

const icons={
  close:'M6 6L18 18M18 6L6 18',back:'M20 12H4M11 5L4 12L11 19',
  sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q24 12 19 18',
  saved:'M6 21V4H18V21L12 17Z',
  add:'M6 21V4H18V21L12 17ZM9 10H15M12 7V13',
  play:'M6 4L19 12L6 20Z',pause:'M8 5V19M16 5V19',
  menu:'M3 6H21M3 12H21M3 18H21'
};
function glyph(button,name){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const p=document.createElementNS(ns,'path');p.setAttribute('d',icons[name]);svg.append(p);
  button.replaceChildren(svg);
}
const time=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
const streets={
  spb:{name:['Петербург','St Petersburg'],area:['Екатерининский канал','Catherine Canal'],
    views:[['Набережная','Quay',0,16,.08,.1],['Вода','Water',-5,7,.68,.04],
      ['С моста','From the bridge',-16,-25.1,-.34,.06],['Лавка','Shop',2,9,-.8,.03]],
    links:[['near-demidov','Демидов мост','Demidov Bridge',-7,2.6,-18],
      ['letters-crime','Роман в журнале','A serial novel',7,3.5,-.6],
      ['walk-dostoevsky','730 шагов','730 steps'],['letters-sennaya','Сенная площадь','Sennaya Square']]},
  moscow:{name:['Москва','Moscow'],area:['Замоскворечье','Zamoskvorechye'],
    views:[['Переулок','Lane',0,16,0,.1],['У ворот','At the gate',1,-3,-.91,.065],
      ['Под липами','Under the trees',4.31,22,.13,.12],['Купола','Domes',0,-49,0,.24]],
    links:[['inst-tretyakov','Дом Третьяковых','Tretyakov house',7.7,3,-9],
      ['walk-zamoskvorechye','Маршрут к галерее','Gallery walk',-7.3,2.8,2],
      ['walk-tolmachi','Никола в Толмачах','St Nicholas in Tolmachi'],['walk-kadashi','Кадаши','Kadashi']]}
};
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];

// The atlas owns the surrounding application and its navigation. This
// component owns a single reversible 3D session, with no URL or history writes.
export function mountWorld(host,{THREE,lang='ru',initial,onRecord,onClose,storage}={}){
  const en=lang==='en',t=(ru,enText)=>en?enText:ru;
  const journey=createJourney({initial,lang,storage}),audio=streetSound();
  const el=(parent,tag,cls='',label='')=>{
    const node=document.createElement(tag);
    node.className=cls;node.textContent=label;parent.append(node);return node;
  };
  const shell=el(host,'div'),root=shell.attachShadow({mode:'open'});
  el(root,'style','',styles);
  const pane=el(root,'div','world');pane.lang=lang;
  const canvas=el(pane,'canvas');canvas.tabIndex=0;
  canvas.setAttribute('aria-label',t('Идти — WASD, смотреть — стрелки или перетаскивание','Walk with WASD, look with arrows or drag'));
  let stage;
  try{stage=createStage(THREE,canvas);}catch(err){shell.remove();throw err;}
  const btn=(parent,title,fn,cls='',icon)=>{
    const b=el(parent,'button',cls,title);b.type='button';b.onclick=fn;
    if(icon){b.setAttribute('aria-label',title);b.title=title;glyph(b,icon);}
    return b;
  };
  const keys=new Set(),held=new Set(),poses=new Map();
  let running=false,closed=false,tab='',drag,raf=0,prev,seconds=0,minute=0,
    playing=false,sync=false,sound=false,pace=0,distance=0,markers=true;
  const clear=()=>{keys.clear();held.clear();drag=null;pace=0;};
  const press=(b,v)=>b.setAttribute('aria-pressed',String(v));
  const cities=el(pane,'div','bar'),locations=el(cities,'div','set'),years=el(cities,'div','set');
  const control=el(pane,'div','bar right');
  const badge=el(pane,'div','badge'),area=el(badge,'b'),stamp=el(badge,'span');
  const rail=el(pane,'div','bar time');
  const menu=el(pane,'div','card');menu.hidden=true;
  const pads=el(pane,'div','pad'),labels=el(pane,'div','labels');
  const status=el(pane,'div','key');status.hidden=true;status.setAttribute('role','status');
  let timeout;
  function notify(message){
    clearTimeout(timeout);status.textContent=message;status.hidden=false;
    timeout=setTimeout(()=>status.hidden=true,3600);
  }
  const towns=Object.entries(streets).map(([city,s])=>[city,btn(locations,t(...s.name),()=>{
    const current=journey.get();
    if(current.city===city)return;
    const target=crossing(current,city,sync);
    if(!target){notify(t('За пределами лета. Смените время.','Outside summer. Change the time.'));return;}
    set({...poses.get(city),...target});
  })]);
  const dates=[1866,1876,1896].map(y=>[y,btn(years,String(y),()=>set({date:y+journey.get().date.slice(4)}))]);
  const soundKey=btn(control,t('Звук улицы','Street sound'),async()=>{
    try{await audio.enable(!sound);sound=!sound;press(soundKey,sound);}
    catch{notify(t('Звук недоступен','Audio unavailable'));}
  },'','sound');
  press(soundKey,false);
  const shelf=btn(control,t('Закладки','Bookmarks'),()=>panel('saves'),'','saved');
  const options=btn(control,t('Виды и истории','Views and stories'),()=>panel('views'),'','menu');
  if(onClose)btn(control,t('В каталог','To catalogue'),onClose,'','back');
  const play=btn(rail,t('Повтор суток, 2 минуты за секунду','Loop day, two minutes per second'),()=>run(!playing),'','play');
  function run(on){playing=on;press(play,on);glyph(play,on?'pause':'play');minute=0;}
  run(false);
  const clock=btn(rail,'',()=>panel('date'),'clock');
  const track=el(rail,'input');track.type='range';track.min='0';track.max='1439';
  track.setAttribute('aria-label',t('Местное солнечное время','Local solar time'));
  track.oninput=()=>{run(false);journey.set({minutes:track.valueAsNumber});clockTick();};
  const calendar=btn(rail,t('Дата','Date'),()=>panel('date'));
  btn(rail,t('Сохранить вид','Save view'),()=>{
    const item=journey.save();
    notify(item?journey.persisted()?t('Вид сохранён','View saved'):t('Сохранено до закрытия панели','Saved for this session'):t('Нет места. Удалите закладку.','Remove a bookmark to make space.'));
    if(tab==='saves')panel(tab,true);
  },'','add');
  function clockTick(){
    const n=journey.get().minutes;
    clock.textContent=time(n);track.value=String(n);track.setAttribute('aria-valuetext',time(n));
  }
  function closePanel(){
    tab='';menu.hidden=true;
    for(const b of [shelf,options,calendar,clock])b.setAttribute('aria-expanded','false');
  }
  function focus(){canvas.focus({preventScroll:true});}
  function panel(next,redraw=false){
    if(next===tab&&!redraw){closePanel();focus();return;}
    clear();closePanel();tab=next;menu.replaceChildren();menu.hidden=false;
    const p=journey.get(),street=streets[p.city];
    const owner=next==='views'?options:next==='saves'?shelf:calendar;
    owner.setAttribute('aria-expanded','true');
    const dismiss=btn(menu,t('Закрыть','Close'),()=>{closePanel();owner.focus();},'close','close');
    const line=()=>el(menu,'div','line'),hint=s=>el(menu,'small','',s);
    if(next==='date'){
      el(menu,'h2','',t('Один летний день','One summer day'));
      hint(datePair(p.date,lang));
      const field=el(menu,'input'),year=p.date.slice(0,4);
      field.type='date';field.value=p.date;field.min=year+'-06-01';field.max=year+'-08-31';
      field.setAttribute('aria-label',t('Дата по новому стилю','Gregorian date'));
      field.onchange=()=>{if(field.value&&field.validity.valid)set({date:field.value});};
      hint(t('Июнь — август, новый стиль','June to August, Gregorian'));
      const times=line();
      for(const n of [330,720,1020,1222])btn(times,time(n),()=>{run(false);set({minutes:n});});
      hint(t('При смене города сохранить','When changing city, keep'));
      const modes=line();
      for(const [label,value] of [[t('Местный час','Clock time'),false],[t('Один момент','Same instant'),true]]){
        press(btn(modes,label,()=>{sync=value;panel('date',true);}),sync===value);
      }
      el(menu,'p','',t('Солнечное время условное. Для одного момента в Москве на 29 минут позже по долготе. Пуск повторяет выбранные сутки.',
        'Approximate solar time. At a single instant Moscow is 29 minutes ahead by longitude. Play loops the chosen day.'));
    }else if(next==='saves'){
      el(menu,'h2','',t('Мои закладки','My bookmarks'));
      const list=journey.list();
      hint(list.length+' / 32 · '+(journey.persisted()?t('В этом браузере','This browser'):t('Есть временные записи','Session storage in use')));
      if(!list.length)el(menu,'p','',t('Нажмите на закладку с плюсом у часов, чтобы сохранить место и взгляд.','Press the bookmark with a plus beside the clock to save this view.'));
      for(const item of list){
        const row=line();
        const entry=btn(row,item.label,()=>{
          const before=journey.get();
          if(!journey.restore(item.id)){panel('saves',true);return;}
          remember(before);run(false);syncUI();focus();
        },'entry');
        el(entry,'small','',datePair(item.date,lang));
        btn(row,t('Удалить','Remove'),()=>{
          if(!journey.remove(item.id))notify(t('Не удалось удалить','Removal failed'));
          panel('saves',true);
        },'','close');
      }
    }else{
      el(menu,'h2','',t(...street.area));
      const views=line();
      for(const [ru,eng,x,z,yaw,pitch] of street.views)btn(views,t(ru,eng),()=>set({x,z,yaw,pitch}));
      if(onRecord){
        hint(t('В атласе · тема, а не точный адрес кадра','In the atlas · related topics, approximate locations'));
        for(const [id,ru,eng] of street.links)btn(line(),t(ru,eng),()=>onRecord(id),'entry');
        press(btn(line(),t('Метки на улице','Street labels'),()=>{markers=!markers;panel('views',true);}),markers);
      }
      el(menu,'p','',t('Идите клавишами WASD или экранными стрелками. Поверните взгляд мышью, пальцем или стрелками клавиатуры.',
        'Walk with WASD or the on-screen arrows. Look around by dragging or using the arrow keys.'));
      hint(t('U · Авторская реконструкция. Дома и жители условны.','U · Interpretive reconstruction. Buildings and residents are illustrative.'));
    }
    if(!redraw)dismiss.focus({preventScroll:true});
  }
  let live=[];
  function syncUI(){
    closePanel();clear();
    const p=journey.get(),street=streets[p.city];
    for(const [city,b] of towns)press(b,p.city===city);
    for(const [y,b] of dates)press(b,p.date.startsWith(y));
    area.textContent=t(...street.area)+' · U  ·  ';
    stamp.textContent=datePair(p.date,lang);
    clockTick();labels.replaceChildren();live=[];
    if(onRecord)for(const [id,ru,eng,...xyz] of street.links){
      if(!xyz.length)continue;
      const b=btn(labels,t(ru,eng),()=>onRecord(id),'marker');
      b.hidden=true;live.push({xyz,b});
    }
  }
  function remember({city,x,z,pitch,yaw}){poses.set(city,{x,z,pitch,yaw});}
  function set(patch){
    const before=journey.get();
    const p=journey.set(patch);
    remember(before);syncUI();focus();
    return p;
  }
  for(const [code,label,ru,eng] of [['KeyW','↑','Вперёд','Forward'],['KeyA','←','Влево','Left'],
    ['KeyS','↓','Назад','Back'],['KeyD','→','Вправо','Right']]){
    const b=btn(pads,label,e=>{if(!e.detail)nudge(code);});
    b.setAttribute('aria-label',t(ru,eng));
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(code);};
    b.onlostpointercapture=()=>held.delete(code);
    b.oncontextmenu=e=>e.preventDefault();
  }
  function nudge(code){held.add(code);move(.085);held.delete(code);}
  canvas.onpointerdown=e=>{
    if(drag)return;
    closePanel();focus();canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  const tilt=v=>Math.max(-1.3,Math.min(1.3,v));
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const p=journey.get();
    journey.set({yaw:p.yaw-(e.clientX-drag.x)*.004,pitch:tilt(p.pitch-(e.clientY-drag.y)*.004)});
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>drag=null;
  pane.onkeydown=e=>{
    if(e.key==='Escape'&&tab){closePanel();focus();e.stopPropagation();}
    if(e.target!==canvas||e.altKey||e.metaKey||e.ctrlKey||!movement.includes(e.code))return;
    keys.add(e.code);e.preventDefault();e.stopPropagation();
  };
  pane.onkeyup=e=>keys.delete(e.code);
  canvas.onblur=()=>keys.clear();
  const down=k=>Number(keys.has(k)||held.has(k));
  function move(dt){
    const fore=down('KeyW')-down('KeyS'),side=down('KeyD')-down('KeyA');
    const turn=down('ArrowLeft')-down('ArrowRight'),look=down('ArrowUp')-down('ArrowDown');
    const p=journey.get(),yaw=p.yaw+turn*dt*1.65,pitch=tilt(p.pitch+look*dt*1.05);
    const scale=dt*1.65/Math.max(1,Math.hypot(fore,side));
    const dx=scale*(side*Math.cos(yaw)-fore*Math.sin(yaw)),dz=-scale*(side*Math.sin(yaw)+fore*Math.cos(yaw));
    const x=dx&&stage.clear(p,p.x+dx,p.z)?p.x+dx:p.x;
    const z=dz&&stage.clear(p,x,p.z+dz)?p.z+dz:p.z;
    const step=Math.hypot(x-p.x,z-p.z);
    if(turn||look||step)journey.set({x,z,yaw,pitch});
    pace+=(Number(step>0)-pace)*Math.min(dt*10,1);
    distance+=step;
    return step>0;
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function tick(now){
    if(closed||!running||document.hidden)return;
    if(!stage.ready()){raf=requestAnimationFrame(tick);return;}
    const delta=prev===undefined?0:Math.max(0,(now-prev)/1000);
    prev=now;seconds+=delta;
    const moving=move(Math.min(.1,delta));
    if(playing&&(minute+=delta*2)>=1){
      journey.set({minutes:(journey.get().minutes+Math.floor(minute))%1440});
      minute%=1;clockTick();
    }
    const p=journey.get();
    stage.draw(p,seconds,delta,reduce.matches?0:Math.sin(distance*9.1)*.021*pace);
    if(sound)audio.update(p,seconds,moving);
    const spots=[];
    for(const {xyz,b} of live){
      const xy=markers&&stage.project(...xyz);
      b.hidden=!xy||spots.some(([x,y])=>Math.abs(x-xy[0])<158&&Math.abs(y-xy[1])<44);
      if(!b.hidden){
        b.style.left=xy[0]+'px';b.style.top=xy[1]+'px';spots.push(xy);
      }
    }
    raf=requestAnimationFrame(tick);
  }
  function wake(){
    cancelAnimationFrame(raf);clear();prev=undefined;
    const active=running&&!document.hidden;
    if(active)raf=requestAnimationFrame(tick);
    if(sound)audio.enable(active).catch(()=>{press(soundKey,false);sound=false;});
  }
  function refresh(e){if(tab==='saves'&&(!e.key||e.key.startsWith(JOURNEY_PREFIX)))panel(tab,true);}
  function pause(){running=false;wake();}
  function resume(){
    if(closed)return;
    visible.disconnect();visible.observe(canvas);
    running=true;stage.resize();focus();wake();
  }
  // A cached panel can be hidden by a host tab without a navigation event.
  const visible=new IntersectionObserver(entries=>{
    const entry=entries.at(-1);
    if(!running||closed)return;
    if(!entry.isIntersecting){
      cancelAnimationFrame(raf);clear();prev=undefined;
      if(sound)void audio.enable(false);
    }else if(prev===undefined)wake();
  });
  visible.observe(canvas);
  const observer=new ResizeObserver(()=>{if(running&&!closed&&canvas.clientWidth)stage.resize();});
  observer.observe(canvas);
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('blur',clear);
  window.addEventListener('storage',refresh);
  syncUI();resume();
  return {pause,resume,set,get:journey.get,stats:stage.stats,dispose(){
    if(closed)return;
    closed=true;running=false;cancelAnimationFrame(raf);clearTimeout(timeout);
    document.removeEventListener('visibilitychange',wake);
    window.removeEventListener('blur',clear);window.removeEventListener('storage',refresh);
    observer.disconnect();visible.disconnect();audio.dispose();stage.dispose();shell.remove();
  }};
}
