import { valley } from './valley';
import * as T from 'three';
import { hands } from './hands';
import { cabinet } from './room';
import { plate, level } from './plate';
import { sound } from './sound';
import { bend, clamp, desk, ease, eye, flight, flightMs, framing, H, homeView, mix, peaks, read, ridge, riverDistance, selo, source, unit, W, type View } from './route';
import './atlas.css';
import { seeing, projected } from './seeing';

const title='Царское Село · август 1785 года';
const role='Вы — студент Географического департамента Академии наук. Встреча с Екатериной II — реконструкция.';
const controls=`
<canvas tabindex="0" aria-label="Карта России. Ведите указку мышью или пальцем. Клавиша подсказки — вопросительный знак."></canvas>
<div class="geo-caption geo-fade"><strong>${title}</strong><span>${role}</span></div>
<div class="geo-hint geo-fade" role="status"></div>
<div class="geo-tools"><button data-go="home" hidden>Весь лист</button><button data-go="guide" aria-label="Как управлять и что известно">Карта и указка</button></div>
<section class="geo-sheet" hidden aria-label="Карта и указка">
<button class="geo-close" data-go="guide" aria-label="Закрыть">×</button>
<small>${title}</small>
<h2>У края карты</h2>
${role}
<p>Ведите указку по листу. Задержите её над рекой или горами.</p>
<nav><button data-go="selo">Царское Село</button><button data-go="river">Волга</button><button data-go="ridge">Горы</button><button data-go="home">Весь лист</button></nav>
<p>Колесо приближает лист. Тяните, чтобы сдвинуть взгляд. Правой кнопкой можно обойти стол.</p>
<p>Двумя пальцами приближайте и поворачивайте лист. На Волге коснитесь воды, чтобы спуститься.</p>
<nav><button data-go="turn">Шаг влево</button><button data-go="back">Шаг вправо</button><button data-go="mute">Без звука</button></nav>
<details><summary>Клавиши</summary><p>1 — Царское Село, 2 — Волга, 3 — горы. Стрелки двигают взгляд, плюс и минус меняют масштаб. А и D — обход. Пробел — спуск к Волге и подъём. Esc — назад. Знак вопроса — эта справка.</p></details>
<details><summary>Что написано на карте</summary>
<p><em>Трускот и Шмидт, 1776.</em> Библиотека Конгресса США, отдел географии и карт, G7000 1776 .T7, лист 1. Общественное достояние. Сверено по гравюре. Перевод редакции.</p>
<p lang="la">Tabula Geographica Generalis Imperii Russici ad normam novissimarum observationum astronomicarum concinnata a Joh. Trescotio et Jac. Schmidio 1776.</p>
<p>Генеральная географическая карта Российской империи, составленная по новейшим астрономическим наблюдениям И. Трускотом и Я. Шмидтом.</p>
<p>Sarskoe Sjelo — Царское Село. Wolga — Волга. Twer — Тверь. Lac. Ladoga — Ладожское озеро. Mare Balticum — Балтийское море.</p>
<p>Кабинет, разговор, след ладони и вид с реки — реконструкция. Высоты условны.</p>
<p>Кисти — MakeHuman HM08 и MargaretToigo, CC0. Ветер и вода — Frank Schulte и Peter Cusack, общественное достояние. Ткань, перо, бумага — USC Red Library, Craig Smith, CC0.</p>
</details>
</section>
<div class="geo-loading">Разворачиваем карту…</div>`;

export async function openAtlas(host: HTMLElement) {
  const options = new URLSearchParams(location.search);
  if(!["drawing","list","cabinet","evening"].some(key=>options.has(key)))return (await import("./rapid")).rapid(host);
  if(!new URLSearchParams(location.search).has('list')&&!new URLSearchParams(location.search).has('cabinet'))return (await (new URLSearchParams(location.search).has('evening')?import('./msta/start'):import('./msta/nightStart'))).start(host);
  if(new URLSearchParams(location.search).get('list')!=='1')return (await import('./wall')).openWall(host);
  host.classList.add('geo'); host.innerHTML=controls;
  const el=(s:string)=>host.querySelector<HTMLElement>(s)!;
  const canvas=host.querySelector('canvas')!;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.00006,12);
  const [paper,pose]=await Promise.all([plate(scene),hands(scene)]);
  const court=cabinet(scene,paper.light);
  const audio=sound(), ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0),0);
  const tools=el(".geo-tools");
  const guide=el('.geo-sheet'), home=el('[data-go="home"]'), caption=el('.geo-caption'), hint=el('.geo-hint');
  const view={...desk}, to={...desk}, mark=new T.Vector3(), contact=new T.Vector3(selo[0],0,selo[1]);
  const {tip,grip,cuff,awake,clock}=paper.light;
  tip.value.copy(contact);
  const deskParts=scene.children.slice();
  const showValley=valley(scene,clock);
  let fit=1, aspect=1, cropped=false, down=0, towards=false, glance=0, zoomed=false, last=0, time=0;
  let glide: { from:View; start:number; travel:number }|null=null;
  let entered=false, following=false, near=false, hold=0, first=0, hideAt=0;
  let text='', touchAt=0;
  const see=seeing(host,()=>{
    const pin=(text:string,v:T.Vector3)=>({text,point:()=>projected(v,camera)});
    if(down>0)return {title:'У Волги',lines:[
      pin('Здесь вода идёт по руслу.',new T.Vector3(bend[0],.00045,bend[1]-.0015)),
      pin('Лес поднимается над песком.',new T.Vector3(bend[0]+.0022,.0008,bend[1]-.004))],
      tryIt:'Потяните вбок, чтобы осмотреть берег.',why:'Вода занимает низину. Этот пейзаж придуман по линиям листа.',source:'Оттиск 1776 года, верхняя Волга. Долина — реконструкция.'};
    const nearby=(p:number[])=>view.distance<.53&&Math.hypot(view.x-p[0],view.z-p[1])<view.distance*.21;
    const print='Трускот и Шмидт, 1776, G7000 1776 .T7, лист 1.';
    if(nearby(peaks))return {title:'Горы на бумаге',lines:[
      pin('Здесь штрихи показывают горы.',new T.Vector3(peaks[0],0,peaks[1])),
      pin('Остриё поднимает бумагу.',tip.value)],
      tryIt:'Задержите указку и отведите её.',why:'Штрихи отмечают хребет. Высоту гор мы придумали.',source:print};
    if(nearby(bend))return {title:'Верхняя Волга',lines:[
      pin('Здесь Волга делает поворот.',new T.Vector3(bend[0],0,bend[1])),
      pin('Указка отмечает место.',tip.value)],
      tryIt:'Коснитесь воды, чтобы спуститься.',why:'Изгиб русла называют излучиной. Вид с берега — реконструкция.',source:print};
    if(nearby(selo))return {title:'Царское Село',lines:[
      pin('Sarskoe Sjelo — Царское Село.',new T.Vector3(selo[0],0,selo[1])),
      pin('Здесь конец указки.',tip.value)],
      tryIt:'Приблизьте буквы колесом или щипком.',why:'Лист напечатан с гравированной доски. Вблизи видны отдельные штрихи.',source:print};
    if(zoomed)return {title:'Оттиск вблизи',lines:[
      pin('Линии на бумаге — следы печати.',new T.Vector3(view.x,0,view.z)),
      pin('Здесь конец указки.',tip.value)],
      tryIt:'Потяните лист, чтобы рассмотреть соседние места.',why:'Линии на бумаге сохраняют форму штрихов гравёра.',source:print};
    return {title:'За столом студента',lines:[
      pin('Здесь конец указки.',tip.value),
      pin('Здесь Царское Село.',new T.Vector3(selo[0],0,selo[1])),
      pin('Белый след оставила ладонь.',new T.Vector3(.49,0,.206))],
      tryIt:'Задержите указку над водой или горами.',why:'Штрихи показывают форму земли. По их высоте здесь нельзя измерить гору.',
      source:'Трускот и Шмидт, 1776, G7000 1776 .T7. След и встреча — реконструкция. В письме № 143, с. 358, есть только побелка.'};
  });
  const back=document.createElement('a');back.className='geo-return';back.textContent='К настенной карте';back.href=location.pathname+'?all&cabinet=1#karta-1785';guide.append(back);
  function size(){
    const atHome=!see.shown() && !down && !towards && !glide && Math.abs(to.yaw-homeView(aspect).yaw)<.001 &&
      Math.abs(to.distance-homeView(aspect).distance)<.001;
    aspect=host.clientWidth/host.clientHeight;
    if(atHome) { Object.assign(to,homeView(aspect)); Object.assign(view,to); }
    camera.aspect=aspect; camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    if(see.shown())renderer.render(scene,camera);
  }
  size(); window.addEventListener('resize',size);
  function locate(x:number,y:number) {
    ray.setFromCamera(new T.Vector2(x/host.clientWidth*2-1,1-y/host.clientHeight*2),camera);
    const p=ray.ray.intersectPlane(plane,new T.Vector3());
    return p && Math.abs(p.x)<=W*unit/2 && Math.abs(p.z)<=H*unit/2 ? p:null;
  }
  function point(x:number,y:number){
    if(down>0)return;
    const spot=locate(x,y);following=true;
    if (spot) contact.copy(spot);
    else following=false;
    touchAt=time;
  }
  function go(v:View,goal?:number[]){
    towards=false; glance=0;
    glide={from:{...view},start:time,travel:1.58+Math.min(1,Math.abs(view.x-v.x))};
    Object.assign(to,v);
    if(goal) {contact.set(goal[0],0,goal[1]); following=true;}
    else following=false;
  }
  function enter(){
    audio.wake();entered=true;
  }
  function menu(show:boolean) {
    guide.hidden=!show;
    if(show)el('.geo-close').focus();else canvas.focus({preventScroll:true});
  }
  function action(id:string) {
    enter();
    if(id==='guide') {menu(!!guide.hidden);return;}
    if(id==='mute') {
      el('[data-go="mute"]').textContent=audio.toggle()?'Включить звук':'Без звука';
      return;
    }
    menu(false);
    if(id==='home' && (down>0||towards)) {towards=false;return;}
    if(id==='home')go(homeView(aspect));
    if(id==='selo')go(read,selo);
    if(id==='river')go(source,bend);
    if(id==='ridge')go(ridge,peaks);
    if(id==='turn'||id==='back'){glide=null; to.yaw+=id==='turn'?.42:-.42;}
    if(id==='dive'){
      towards=!towards;
      if(towards){if(glide){Object.assign(to,view);glide=null;}glance=0;contact.set(bend[0],0,bend[1]);}
    }
  }
  host.querySelectorAll<HTMLButtonElement>('button[data-go]').forEach(b=>b.onclick=()=>action(b.dataset.go!));
  function zoom(factor:number,anchor:T.Vector3|null) {
    if(down>0){towards=false;return;}
    glide=null;
    const d=clamp(to.distance*factor,.039,2.25);
    if(anchor && d<to.distance){
      const f=1-d/to.distance;
      to.x=mix(to.x,anchor.x,f); to.z=mix(to.z,anchor.z,f);
      contact.copy(anchor); following=true;
    }
    to.distance=d;to.pitch=mix(1.4,.95,ease(d));
  }
  function shift(dx:number,dy:number) {
    glide=null;
    const k=.61*view.distance*fit/host.clientHeight;
    const s=Math.sin(view.yaw),c=Math.cos(view.yaw);
    to.x=clamp(to.x-(dx*c+dy*s)*k,-.73,.73);
    to.z=clamp(to.z-(dy*c-dx*s)*k,-.355,.355);
  }
  const fingers=new Map<number,T.Vector2>();
  let drag=0, turn=false;
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(see.shown())return;
    enter();menu(false);canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
    drag=fingers.size>1?10:0;turn=e.button===2||e.shiftKey;
    if(!turn)point(e.clientX,e.clientY);
  };
  canvas.onpointermove=e=>{
    if(!guide.hidden||see.shown())return;
    const p=fingers.get(e.pointerId), x=e.clientX,y=e.clientY;
    if(!p) {if(e.pointerType==='mouse')point(x,y);return;}
    const dx=x-p.x,dy=y-p.y;
    drag+=Math.hypot(dx,dy);
    const q=Array.from(fingers.values()).find(a=>a!==p);
    if(down>0)glance=clamp(glance-dx*.006,-1.45,1.45);
    else if(q){
      const old=p.clone().sub(q), now=new T.Vector2(x,y).sub(q);
      zoom(old.length()/Math.max(now.length(),1),locate((q.x+x)/2,(q.y+y)/2));
      to.yaw+=Math.atan2(old.cross(now),old.dot(now));
    } else if(turn) {
      glide=null;to.yaw+=dx*.005;to.pitch=clamp(to.pitch+dy*.004,.42,1.54);
    } else if(zoomed && drag>6)shift(dx,dy);
    else point(x,y);
    p.set(x,y);
  };
  canvas.onpointercancel=e=>{fingers.delete(e.pointerId);following=false;};
  canvas.onpointerup=e=>{
    fingers.delete(e.pointerId);
    if(see.shown())return;
    if(!turn && drag<7) {
      if(down>0||towards){towards=false;return;}
      const p=locate(e.clientX,e.clientY);
      if(p && riverDistance(p.x,p.z)<Math.min(.014,.054*view.distance)){
        if(view.distance>.48)go(source,bend);else action('dive');
      }else if(p)zoom(.42,p);
    }
  };
  canvas.onpointerleave=()=>{if(!fingers.size)following=false;};
  canvas.onwheel=e=>{e.preventDefault();if(see.shown())return;enter();zoom(Math.exp(clamp(e.deltaY*.0014,-1,1)),locate(e.clientX,e.clientY));};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){if(guide.hidden)action('home');else menu(false);return;}
    if(e.key==='?'||e.code==='KeyH'){action('guide');return;}
    if(!guide.hidden||e.target instanceof HTMLButtonElement)return;
    const cmd:Record<string,string>={Digit1:'selo',Digit2:'river',Digit3:'ridge',KeyA:'turn',KeyD:'back',Space:'dive',Home:'home'};
    if(cmd[e.code]) {e.preventDefault(); if(!e.repeat)action(cmd[e.code]);return;}
    if(e.key==='+'||e.key==='=')zoom(.72,contact);
    if(e.key==='-')zoom(1.39,null);
    if(e.key.startsWith('Arrow')){
      const dx=Number(e.key==='ArrowLeft')-Number(e.key==='ArrowRight');
      if(down>0)glance=clamp(glance+dx*.12,-1.45,1.45);
      else shift(105*dx,105*(Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown')));
    }
  });
  function say(message:string,life:number) {
    if(message!==text){text=message;if(message)hint.textContent=message;hideAt=time+life;}
    const visible=guide.hidden && time<hideAt && !!text && down===0;
    hint.style.opacity=visible?'1':'0';
    if(visible) {
      mark.copy(tip.value).project(camera);
      const w=host.clientWidth,h=host.clientHeight;
      hint.style.left=clamp((mark.x+1)*w/2+14,14,w-hint.offsetWidth-15)+'px';
      hint.style.top=clamp((1-mark.y)*h/2-hint.offsetHeight-21,15,h-hint.offsetHeight-12)+'px';
    }
  }
  function tick(ms:number){
    if(see.shown()){last=ms;see.draw();requestAnimationFrame(tick);return;}
    const dt=last?Math.max(0,(ms-last)/1000):0;last=ms;time+=dt;
    const alpha=1-Math.exp(-dt*4.2);
    if(!towards && !down) {
      if(glide){
        const k=ease((time-glide.start)/glide.travel);
        const a=glide.from,b=to;
        // Lean first, then turn towards the small lettering as it fills the view.
        view.distance=mix(a.distance,b.distance,k);
        view.pitch=mix(a.pitch,b.pitch,k);
        view.yaw=mix(a.yaw,b.yaw,k);
        view.x=mix(a.x,b.x,k);view.z=mix(a.z,b.z,k);
        if(k===1)glide=null;
      }else for(const key of Object.keys(to) as (keyof View)[])view[key]=mix(view[key],to[key],alpha);
      ({fit,cropped}=framing(view,aspect));
    }
    down=clamp(down+(towards?1:-1)*Math.min(1500,dt*1000)/flightMs);
    const f=flight(view,fit,down,glance);
    showValley(f.landscape);
    for(const obj of deskParts)obj.visible=f.landscape<1 || obj instanceof T.Light;
    paper.stream.visible=f.landscape<.83;
    camera.position.fromArray(down?f.position:eye(view,fit));
    camera.near=clamp(camera.position.y*.085,.000045,.09);camera.updateProjectionMatrix();
    camera.lookAt(...f.aim); camera.rotateY(f.glance); camera.updateMatrixWorld();
    const dist=Math.hypot(tip.value.x-contact.x,tip.value.z-contact.z);
    const speed=ease(dist/.068);
    clock.value=time; paper.light.look.value=1-Math.cos(view.yaw);
    if(dist>.004 || !following)hold=0;else hold+=dt;
    const power=ease((hold-.09)/.48);
    awake.value=mix(awake.value,power,1-Math.exp(-dt*8));
    tip.value.lerp(contact,1-Math.exp(-dt*15));
    tip.value.y=level(tip.value.x,tip.value.z,awake.value,time)+speed*.052+(following?0:.003+.00085*Math.cos(time*1.4))+ease(down*4)*.4;
    const aside=court(view.yaw,time);
    const arm=pose(tip.value,time,view.yaw,speed,ease(down*4),aside);
    grip.value.copy(arm.hold);cuff.value.copy(arm.cuff);
    const waiting=paper.detail(view.x,view.z,view.distance*fit,dt);
    const river=riverDistance(tip.value.x,tip.value.z);
    near=river<Math.min(.018,.066*view.distance);
    zoomed=cropped||view.distance<1.18;
    audio.update(following && speed<.02 && down===0,speed,Math.max((1-ease(river/.022))*awake.value*.52,f.landscape));
    home.hidden=!(zoomed||down||towards||Math.abs(view.yaw-homeView(aspect).yaw)>.12);
    tools.classList.toggle('sleep',home.hidden&&time-Math.max(touchAt,4)>3&&guide.hidden===true);
    home.textContent=down||towards?'К столу':'Весь лист';
    caption.style.opacity=time<6&&!entered?'1':'0';
    if(!entered && time<8 && !touchAt) say('Покажи, где мы. Коснись карты.',8);
    else if(following && hold>.28 && near) say(zoomed?'Волга · нажмите на воду, чтобы спуститься':'Волга · нажмите, чтобы приблизить',4);
    else if(following && hold>.28 && Math.hypot(contact.x-selo[0],contact.z-selo[1])<.005) say('Здесь мы. Царское Село.',3);
    else say('',0);
    see.draw();
    renderer.render(scene,camera);
    if(!first){el('.geo-loading').hidden=true;first=ms;}
    canvas.dataset.calls=String(renderer.info.render.calls);
    canvas.dataset.triangles=String(renderer.info.render.triangles);
    canvas.dataset.ready=waiting?'proof':'yes';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
