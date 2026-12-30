import * as T from 'three';
import { clamp, ease, flight, flightMs, mix, peaks, selo, bend, type Point } from './route';
import { study } from './study';
import { instruments, tools } from './instruments';
import { gesture } from './gesture';
import { V, group } from './joinery';
import { hanging } from './hanging';
import { valley } from './valley';
import { sluice } from './sluice';
import { sound } from './sound';
import { measure, flatChart } from './measure';
import { divide } from './divide';
import { projected, seeing } from './seeing';
import { examples, lesson, oldWords, page, type Mode } from './labels';
import { A,B,along,half,xyz,coordinates,nose,petersburg,printed,routeLength,summit,tver,upstream } from './questions';
import './wall.css';

type View={x:number;y:number;z:number;d:number;pitch:number;yaw:number;roll:number};
const view=(x:number,y:number,d:number,pitch=0,roll=0,z=0,yaw=0):View=>({x,y,z,d,pitch,roll,yaw});
const station:Point=[selo[0],-selo[1]], mountain:Point=[peaks[0],-peaks[1]];
const rect=([x,y]:Point,z=.003)=>new V(x,y,z);
const riverSide:Point=[bend[0],-bend[1]];
const centre:Point=[(summit[0]+bend[0])*.5,(summit[1]-bend[1])*.5];
const route=new T.CatmullRomCurve3(upstream.map(k=>rect(k)));
const town=20/(upstream.length-1);
const template=`<canvas aria-label="Карта на стене. Ведите указку. Справка по клавише H." tabindex="0"></canvas>
<div class="geo-caption geo-fade"><strong>Царское Село · август 1785</strong><span>Вы — студент Академии наук. Встреча с Екатериной II — реконструкция.</span></div>
<div class="wall-hint"></div><div class="wall-name"></div>
<div class="wall-pin pin-a"></div><div class="wall-pin pin-b"></div>
<div class="wall-copy" hidden><pre>${oldWords}</pre><small>надпись по листу 1772 года, начертание наше</small></div>
<div class="wall-dock"></div>
<div class="wall-nav"><button data-go="back" hidden>Назад</button><button data-go="info" aria-label="О сцене и управление">i</button></div>
<section class="geo-sheet" hidden aria-label="Карта и опыты"></section>
<div class="geo-loading">Вешаем карту…</div>`;
const btn=(act:string,text:string)=>'<button data-go="'+act+'">'+text+'</button>';
const menu=(title:string)=>`<button class="geo-close" data-go="close" aria-label="Закрыть">×</button><small>Царское Село · 1785</small><h2>${title}</h2>`;
const code:Record<string,string>={Digit1:'read',Digit2:'river',Digit3:'ridge',Digit4:'lens',Digit5:'measure',Digit6:'globe',Digit7:'divide',Digit8:'lock',Digit9:'edge',KeyT:'table',KeyL:'lens',KeyD:'measure',KeyG:'globe',KeyV:'valley',KeyI:'info',KeyH:'info',KeyW:'window',Home:'home',Space:'next',Enter:'next',KeyQ:'lesson',KeyO:'old'};
const label:Record<Mode,string>={
 home:'',table:'Стол географа',read:'Царское Село',lens:'Лупа',measure:'',globe:'',chart:'',ridge:'Каменные гребни',river:'',divide:'',valley:'Верхняя Волга · реконструкция',lock:'',edge:'Чукоцкой Нос',old:'',window:'Утро в саду · реконструкция',object:'',
};

export async function openWall(host:HTMLElement){
 host.classList.add('geo','wall');host.innerHTML=template;
 const $=(selector:string)=>host.querySelector<HTMLElement>(selector)!;
 const canvas=host.querySelector('canvas')!,guide=$('.geo-sheet'),dock=$('.wall-dock'),copy=$('.wall-copy');
 const hint=$('.wall-hint'),caption=$('.geo-caption'),name=$('.wall-name'),back=$('[data-go=back]');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.001,12);
 scene.background=new T.Color(0x30231c);
 const room=group(scene),furniture=group(room),arms=group(room);
 const wave=study(furniture);
 const [plate,pose,desk]=await Promise.all([hanging(room),gesture(arms),instruments(furniture)]);
 const u=plate.u, globe=desk.world, div=measure(room), sheet=flatChart(room), terrain=divide(room);
 const showValley=valley(scene,u.clock,true),works=sluice(scene);
 const valleyLight=group(scene);valleyLight.add(new T.HemisphereLight(0xfff0d9,0x9e8876,1.6));
 const sun=new T.DirectionalLight(0xffdeac,2.1);sun.position.set(-.47,.83,-.26);valleyLight.add(sun);
 const lamp=new T.HemisphereLight(0xffecd1,0xb99283,1.13);scene.add(lamp);
 const audio=sound(),ray=new T.Raycaster(),uv=new T.Vector2();
 let aspect=1,mode:Mode='home',prior:Mode='home',picked=-1,topic=0;
 let started=false,time=0,last=0,still=0,down=0,going=false,glance=0,atLock=false;
 let showUntil=7,hover=-1,lift=0,turn=0,tilt=0;
 let progress=0,goal=0,wheel=0,spin=false,guess:Point=[58,102],tight=false,thread=0,swivel=0;
 let selected='',tracked=false,returnTo:Mode|undefined;
 const aim=rect(station,0),tip=aim.clone();
 const start=()=>view(0,-.169,Math.max(2.08,2.75/aspect),.219);
 function focus(m:Mode):View{
   const factor=Math.max(1,1.57/aspect);
   switch(m){
   case 'home':return start();
   case 'read':return view(station[0]-.001,station[1]-.003,.070*Math.min(1.48,factor),.066,-1.16);
   case 'lens':return view(station[0]-.002,station[1]-.004,.137*Math.min(1.46,factor),.036,-1.16);
   case 'ridge':return view(...mountain,.226,.91,-.15,0,-.24);
   case 'measure':case 'chart':return view(0,-.004,(m==='chart'?1.47:1.32)*Math.max(1,1.71/aspect),.04);
   case 'globe':return view(0,-.141,.747*Math.max(1,1.04/aspect),.054,0,.49);
   case 'table':return view(0,-.446,1.435*factor,.786,0,.365);
   case 'object':return view(0,-.136,1.075*Math.max(1,1.04/aspect),.35,0,.48);
   case 'river':return view(...centre,.116*Math.max(1,1.02/aspect),.18,0);
   case 'edge':case 'old':return view(nose[0]+(m==='old'?-.036:0),nose[1],.183,.09,1.185);
   case 'window':return view(-1.047,-.024,1.18,.086,0,-.02,.31);
   case 'divide':return view(0,-.242,1.223*factor,.495,0,.397);
   default:return view(...riverSide,.124,.18);
   }
 }
 const eye=start(),target=start();
 let anim:{from:View;at:number;period:number}|undefined;
 function resize(){
   aspect=host.clientWidth/host.clientHeight;
   cam.aspect=aspect;
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
   renderer.setSize(host.clientWidth,host.clientHeight,false);
   // Changing the drawing buffer clears it, even while the clock is paused.
   if(host.classList.contains('reading')){
     cam.updateProjectionMatrix();renderer.render(scene,cam);return;
   }
   if(!down){Object.assign(target,focus(mode));Object.assign(eye,target);anim=undefined;}
 }
 resize();window.addEventListener('resize',resize);
 function fly(v:View,duration=1.38){
   anim={from:{...eye},at:time,period:duration};
   Object.assign(target,v);
 }
 function touch(){
   if(!started)started=true;
   audio.wake();
 }
 function tell(s:string,duration=5){
   hint.textContent=s;showUntil=time+duration;
 }
 function jump(p:Point){
   aim.set(p[0],p[1],0);tracked=true;still=0;
 }
 function controls(){
   let actions='';
   const b=(k:string,s:string)=>{actions+=btn(k,s);};
   switch(mode){
     case 'home':b('table','К столу');b('read','Где мы?');b('river','Волга');break;
     case 'table':b('lens','Лупа');b('measure','Циркуль');b('globe','Глобус');break;
     case 'read':b('lens','Под лупой');b('ridge','Горы');break;
     case 'lens':b('measure','Циркуль');break;
     case 'measure':b('walk','Отмерить путь');b('globe','На глобус');break;
     case 'globe':b('taut',tight?'Ослабить':'Натянуть');b('chart','На плоскость');break;
     case 'chart':b('globe','К глобусу');b('river','К Волге');break;
     case 'ridge':b('edge','К самому краю');b('river','Волга');break;
     case 'river':b('follow',progress<town-.001?'К Твери':progress<.999?'Вверх по Тверце':'У водораздела');b('valley','К воде');break;
     case 'divide':b('rain','Пустить воду');b('lock','К шлюзу');break;
     case 'lock':if(down===1)b('turn',wheel>=1?'Ещё раз':'Повернуть ворот');break;
     case 'edge':b('old','Достать старый лист');break;
     case 'old':b('sea','Сказать «море»');b('unknown','Сказать «не знаю»');b('cover','Наложить лист');break;
     case 'object':b('rotate','Повернуть');b('table','Положить');break;
   }
   if(['lens','measure','globe','chart','river','divide','lock'].includes(mode)||(mode==='object'&&picked>=4&&picked<=6))b('lesson','Почему?');
   dock.innerHTML=actions;
   dock.classList.toggle('many',mode==='old');
   back.hidden=mode==='home'&&Math.abs(target.d-start().d)<.02&&Math.abs(target.yaw)<.02;
   back.textContent=down||going?'Наверх':mode==='object'?'На стол':'Назад';
 }
 function close(){
   guide.hidden=true;canvas.focus({preventScroll:true});
 }
 function info(lessons=false){
   if(!guide.hidden&&!lessons){close();return;}
   guide.hidden=false;guide.scrollTop=0;
   guide.innerHTML=lessons?menu('Опыты')+lesson(topic)+
     '<details><summary>Другие вопросы</summary><nav>'+['Масштаб','Циркуль','Нитка','Водораздел','Запас воды','Долгота','Октант'].map((s,i)=>btn('q'+i,s)).join('')+'</nav></details>':
     menu('Край карты')+`<p>Вы — студент Географического департамента Академии наук. Царское Село, август 1785 года.</p>
     <nav>${btn('home','Весь лист')}${btn('table','Стол')}${btn('read','Царское Село')}${btn('ridge','Горы')}${btn('window','К окну')}</nav>
     <nav>${btn('lens','Лупа')}${btn('measure','Циркуль')}${btn('globe','Глобус')}${btn('lesson','Почему так?')}</nav>
     <nav>${btn('river','Хлебный путь')}${btn('divide','Водораздел')}${btn('lock','Шлюз')}${btn('edge','Край карты')}</nav>
     <p>Ведите мышью или пальцем. Колесо и щипок меняют масштаб, правая кнопка поворачивает взгляд. Назад — Esc.</p>
     <details><summary>Что здесь реконструкция</summary>
     <p>Встреча с Екатериной II, одежда, кабинет, подвеска, белая ладонь и звуки — реконструкция. В письме № 143, с. 358, названа побелка дома.</p>
     <p>Оттиск Трускота и Шмидта 1776 года увеличен для показа. Размер подлинника 64 × 141 см, масштаб около 1 : 7 250 000. Библиотека Конгресса, G7000 1776 .T7, лист 1.</p>
     <p>Мы добавили линейку. Её длина рассчитана по ширине между рамками. Растяжение, складки, оптика лупы и толщина линий условны.</p>
     <p>Условный груз — хлеб. На шаре современный рельеф Natural Earth. Радиус модели 6 371 км. Точки взяты для опыта (59,9° с. ш., 30,3° в. д. и 66° с. ш., 170° з. д.). По ним нельзя судить о точности старого берега. Развёртка — отдельная сетка с прямыми меридианами.</p>
     <p>Горы, долина, уклоны, рисунок русла, ход капель, отметки воды, приборы и их показания условны. Профиль развёрнут, высоты преувеличены. Один ворот заменяет несколько работ. Режим малой воды и груз — реконструкция. Сутки сжаты до секунд. Свет и движение облаков условны.</p>
     <p>Путь через Тверь, каналы и запас воды — Кокс, т. II, 1785, с. 268–272. Барку тянули вверх по Тверце. Дальше путь шёл через Мсту, Ильмень, Волхов и Ладожский канал к Неве.</p></details>
     <details><summary>Как читать гравюру</summary><p>Генеральная географическая карта Российской империи, составленная по новейшим астрономическим наблюдениям И. Трускотом и Я. Шмидтом. Перевод редакции.</p>
     <p>Sarskoe Sjelo — Царское Село, Peterhof — Петергоф, Wolga — Волга, Twer — Тверь, Toržok — Торжок. Надпись о Носе — по РГБ 01008850867, верхний правый угол.</p></details>
     <details><summary>Все вещи на столе</summary><nav>${tools.map((s,i)=>btn('pick'+i,s)).join('')}</nav></details>
     <details><summary>Клавиши</summary><p>1 — Царское Село, 2 — Волга, 3 — горы, 4 — лупа, 5 — циркуль, 6 — глобус, 7 — водораздел, 8 — шлюз, 9 — край. Пробел — действие, Home — домой. H — справка. Стрелки — сдвиг. Плюс и минус — масштаб.</p></details>
     <details><summary>Образцы и звук</summary><p>Science Museum Group. ${examples.join('. ')}.</p><p>Гравюра в общественном достоянии. Кисти — MakeHuman HM08 и MargaretToigo, CC0. Ветер и вода — Frank Schulte и Peter Cusack, Public Domain Mark. Ткань, перо, бумага — USC Red Library, Craig Smith, CC0.</p></details>
     <nav>${btn('mute',muted?'Включить звук':'Без звука')}<a class="geo-return" href="?all&list=1#karta-1785">Прежний стол</a><a class="geo-return" href="?all&resume=1#karta-1785">К барке</a></nav>`;
   guide.querySelector('button')!.focus({preventScroll:true});
 }
 let muted=false;
 const pins=[$('.pin-a'),$('.pin-b')];
 function loose(){
   tight=false;guess=[59,100];thread=0;globe.tie(guess);globe.g.quaternion.copy(globe.pose);
 }
 function go(next:Mode){
   if(down>0||going){going=false;returnTo=next;controls();return;}
   prior=mode; mode=next;name.textContent=label[mode];copy.hidden=mode!=='old';copy.classList.remove('laid');
   hover=-1;selected='';tell('');turn=tilt=lift=0;
   if(mode==='globe'&&prior!=='chart')loose();
   if(mode==='chart')sheet.draw(guess,tight);
   if(mode==='read'||mode==='lens'){
     jump(station);topic=0;tell(mode==='lens'?'Проведите стеклом по буквам.':'Здесь мы. Царское Село.',3.95);
   }
   if(mode==='home'){jump(station);tracked=false;}
   if(mode==='table')tell('Возьмите со стола любую вещь.',4.5);
   if(mode==='ridge'){jump(mountain);tell('Уведите указку. Что станет с горами?',4.35);}
   if(mode==='measure'){div.reset();topic=1;tell('Выберите шаг на линейке. Дотянитесь до мыса.',5.4);}
   if(mode==='globe'||mode==='chart'){topic=2;swivel=0;if(mode==='globe')tell('Оттяните нить пальцем и натяните её.',4.7);}
   if(mode==='river'){
     if(prior!=='divide')progress=goal=0;
     jump(prior==='divide'?summit:riverSide);topic=3;tell('Хлеб с Волги приходит в Петербург водой. Покажи, как.',6.2);
   }
   if(mode==='divide'){topic=3;if(prior!=='lock')terrain.set(0);}
   if(mode==='edge'){jump(nose);tell('А что дальше?',5);}
   if(mode==='old')jump(nose);
   if(mode==='object'){topic=picked===4?6:5;name.textContent=tools[picked];tell('Потяните, чтобы повернуть.',3.4);}
   if(next==='valley'||next==='lock'){
     topic=4;wheel=0;spin=false;glance=0;atLock=next==='lock';
     jump(atLock?summit:riverSide);
     fly(view(...(atLock?summit:riverSide),.124,.15),.98);
   } else fly(focus(mode),mode==='object'?.69:1.28);
   controls();
 }
 function backOne(){
   if(!guide.hidden){close();return;}
   if(down||going||mode==='lock'||mode==='valley'){
     if(anim&&!going&&!down){go(atLock?'divide':'river');return;}
     returnTo=undefined;going=false;controls();return;
   }
   go(mode==='object'?'table':mode==='old'?'edge':mode==='chart'?'globe':mode==='divide'?'river':'home');
 }
 function command(id:string){
   touch();
   if(see.shown())return;
   if(id==='close'){close();return;}
   if(id==='info'||id==='lesson'){info(id==='lesson');return;}
   if(id.startsWith('q')){topic=Number(id[1]);info(true);return;}
   if(id==='mute'){muted=audio.toggle();$('[data-go=mute]').textContent=muted?'Включить звук':'Без звука';return;}
   if(id==='back'){backOne();return;}
   close();
   if(id==='next'&&mode==='lock'&&down<1)return;
   if(id==='next')id=({measure:'walk',globe:tight?'chart':'taut',divide:'rain',river:'follow',edge:'old',lock:'turn',valley:'back',object:'rotate',chart:'river',table:'lens'} as Partial<Record<Mode,string>>)[mode]??'valley';
   if(id==='back'){backOne();return;}
   if(id.startsWith('pick')){
     picked=Number(id.slice(4));go((['lens','measure','globe'] as Mode[])[picked]??'object');return;
   }
   if(id==='taut'){if(tight)loose();else{tight=true;thread=0;}controls();return;}
   if(id==='walk'){div.walk();tell('');return;}
   if(id==='rain'){terrain.release(time);return;}
   if(id==='follow'){
      if(progress>=.999){go('divide');return;}
      goal=progress<town-.001?town:1;tell('');return;
   }
   if(id==='rotate'){turn+=Math.PI/2;return;}
   if(id==='turn'){if(wheel>=1){wheel=0;spin=false;}else spin=!spin;controls();return;}
   if(id==='sea'||id==='unknown'||id==='cover'){
     selected=id;copy.classList.toggle('laid',id==='cover');
     tell(id==='cover'?'Два листа. Два свидетельства.':id==='sea'?'Вы сказали «море».':'Вы сказали «не знаю».',5);
     return;
   }
   go(id as Mode);
 }
 host.addEventListener('click',e=>{
    const id=(e.target as HTMLElement).closest('button')?.dataset.go;if(id)command(id);
 });
 function anchor(id:string):()=>number[]{
    return ()=>{
      const place=(a:T.Object3D)=>projected(a.getWorldPosition(new V()),cam);
      if(/^\d+$/.test(id))return place(desk.groups[+id]);
      if(id==='picked')return place(desk.groups[picked]);
      if(id==='vacant')return place(desk.shades[picked]);
      if(id==='knot')return place(globe.knot);
      if(id==='a'||id==='b')return projected(globe.g.localToWorld(new V(...xyz(id==='a'?A:B)).multiplyScalar(.14)),cam);
      if(id==='crest')return place(terrain.flag);
      if(id==='boat')return place(works.boat);
      if(id==='gate')return place(works.exit);
      if(id==='winch')return place(works.winch);
      if(id==='tip')return projected(tip,cam);
      if(id==='words'){
        const r=copy.getBoundingClientRect();return [(r.x+r.width/2)/host.clientWidth,(r.y+r.height/2)/host.clientHeight];
      }
      const points:Record<string,T.Vector3>={
       print:new V(.03,.27,0),house:new V(-1.043,.093,0),guest:new V(-.88,-.144,.118),selo:rect(station),
       ridge:rect([mountain[0]-.029,mountain[1]],.01),west:rect(petersburg),east:rect(nose),ruler:div.ruler.position,
       grid:new V(.308,-.065,.042),arc:new V(.03,.147,.042),bend:rect(riverSide),tver:rect(tver),summit:rect(summit),
       left:new V(-.431,-.307,.374),right:new V(.439,-.324,.37),water:new V(bend[0],.00045,bend[1]-.002),
       sand:new V(bend[0]+.0026,.00053,bend[1]-.0053),nose:rect(nose),sea:rect([nose[0]+.008,nose[1]+.014]),
      };
      return projected(points[id],cam);
    };
 }
 const see=seeing(host,()=>{
   if((mode==='lock'||mode==='valley')&&down<.6){
      const note=page('river',picked,anchor);
      const mark=()=>down?projected(new V(bend[0],0,bend[1]),cam):anchor(atLock?'summit':'bend')();
      return {...note,title:'От карты к воде',lines:[
        {text:atLock?'Здесь путь через Вышний Волочёк.':'Здесь изгиб Волги.',point:mark},
        {text:'Штрихи перейдут в берега.',point:()=>[.49,.39]}
      ],tryIt:'Закройте вкладку, чтобы продолжить спуск.',why:'Рельеф и высоты условны. Берега внизу — реконструкция.'};
   }
   if(mode==='home'&&eye.d<1.16||mode==='lens'&&anchor('selo')().slice(0,2).some(v=>v<0||v>1)){
      const note=page('lens',picked,anchor);
      return {...note,title:'Вблизи листа',lines:[
        {text:'Здесь виден оттиск на бумаге.',point:()=>[.52,.45]},
        {text:mode==='lens'?'Лупа увеличивает буквы.':'Указка отмечает место.',point:anchor('tip')}
      ],tryIt:'Колесом или щипком приблизьте лист.'};
   }
   return page(mode,picked,anchor);
 });
 const modal=()=>see.shown()||!guide.hidden;
 function project(x:number,y:number){
   uv.set(x/host.clientWidth*2-1,1-y/host.clientHeight*2);ray.setFromCamera(uv,cam);
 }
 const plane=new T.Plane(new V(0,0,1),0);
 function hit(x:number,y:number):Point|undefined{
   project(x,y);
   const v=ray.ray.intersectPlane(plane,new V());
   return v&&Math.abs(v.x)<=.73&&Math.abs(v.y)<=.355?[v.x,v.y]:undefined;
 }
 function pick(x:number,y:number){
   if(mode!=='home'&&mode!=='table')return -1;
   project(x,y);
   const first=ray.intersectObjects(desk.groups,true)[0];
   if(!first)return -1;
   let child=first.object;
   while(child.parent&&child.parent!==furniture)child=child.parent;
   return desk.groups.indexOf(child as T.Group);
 }
 function zoom(scale:number,point?:Point){
   if(down){backOne();return;}
   if(!['home','lens','read','river','ridge','edge','table','window'].includes(mode))return;
   anim=undefined;
   const d=clamp(target.d*scale,.029,mode==='lens'?.39:start().d);
   if((d>=start().d-.002||mode==='lens'&&d>=.39)&&scale>1){go('home');return;}
   if(point&&scale<1){
     const amount=1-d/target.d;
     target.x=mix(target.x,point[0],amount);target.y=mix(target.y,point[1],amount);
     target.z*=1-amount;jump(point);
   }
   target.d=d;
   if(mode==='home')target.pitch=.219*ease(d);
   controls();
 }
 function shift(dx:number,dy:number){
   anim=undefined;
   const k=.614*eye.d/host.clientHeight,s=Math.sin(eye.roll),c=Math.cos(eye.roll);
   target.x=clamp(target.x-k*(dx*c+dy*s),-.733,.733);
   target.y=clamp(target.y+k*(dy*c-dx*s),-.357,.357);
 }
 function pointer(x:number,y:number){
   const pt=hit(x,y);hover=pick(x,y);
   if(hover>=0){
     canvas.style.cursor='pointer';tell(tools[hover],1.1);return;
   }
   canvas.style.cursor=mode==='home'&&pt?'none':mode==='river'||mode==='lens'?'crosshair':'grab';
   if(going||down||!['home','lens','read','ridge','river','edge'].includes(mode))return;
   if(pt){
     if(mode==='river'){
       let best=1,closest=0;
       for(let i=0;i<upstream.length;i++){
         const d=Math.hypot(pt[0]-upstream[i][0],pt[1]-upstream[i][1]);
         if(d<best){best=d;closest=i;}
       }
       if(best<.00266&&Math.abs(closest-progress*(upstream.length-1))<6.1){
         goal=closest/(upstream.length-1);tell('');
       }else if(best>.003)jump(pt);
     }else jump(pt);
   }else tracked=false;
 }
 function stretch(x:number,y:number){
   project(x,y);const pt=ray.intersectObject(globe.sphere)[0];
   if(!pt)return;
   const q=coordinates(globe.g.worldToLocal(pt.point).toArray());
   guess=[clamp(q[0],50,89.9),clamp(q[1],A[1],B[1])];globe.tie(guess);
   thread=0;if(tight){tight=false;controls();}tell('');
 }
 function dragRidge(x:number,y:number){
   project(x,y);const pt=ray.ray.intersectPlane(new T.Plane(new V(0,0,1),-.389),new V());
   if(pt)terrain.set(pt.x/.535);
 }
 const fingers=new Map<number,T.Vector2>();
 let drag=0,orbit=false;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
   if(modal())return;
   touch();canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
   fingers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));orbit=e.button===2||e.shiftKey;drag=fingers.size>1?12:0;
   if(orbit||fingers.size>1)return;
   const x=e.clientX,y=e.clientY;
   if(mode==='globe')stretch(x,y);
   else if(mode==='divide')dragRidge(x,y);
   else if(mode==='measure'){const p=hit(x,y);if(p)div.select(p);tell('');}
   else if(mode==='lock')spin=false;
   else pointer(x,y);
 };
 canvas.onpointermove=e=>{
   if(modal())return;
   const x=e.clientX,y=e.clientY;
   const a=fingers.get(e.pointerId);
   if(!a){if(e.pointerType==='mouse')pointer(x,y);return;}
   const dx=x-a.x,dy=y-a.y;
   drag+=Math.hypot(dx,dy);
   const other=Array.from(fingers.values()).find(v=>v!==a);
   if(other){
      const v=a.clone().sub(other),w=new T.Vector2(x,y).sub(other);
      zoom(v.length()/Math.max(w.length(),1),hit((other.x+x)*.5,(other.y+y)*.5));
      if(!down)target.roll-=Math.atan2(v.cross(w),v.dot(w));
   }else if(mode==='lock'&&down===1&&!orbit){
      const [cx,cy]=anchor('winch')();
      const px=cx*host.clientWidth,py=cy*host.clientHeight;
      const d=Math.atan2(y-py,x-px)-Math.atan2(a.y-py,a.x-px);
      wheel=clamp(wheel+Math.atan2(Math.sin(d),Math.cos(d))/(2*Math.PI));spin=false;
      if(wheel===1||wheel===0)controls();
   }else if(down)glance=clamp(glance-dx*.005,-1.15,1.15);
   else if(mode==='globe'){
     if(orbit)swivel+=dx*.009;
     else stretch(x,y);
   }else if(mode==='divide')dragRidge(x,y);
   else if(mode==='measure'){const p=hit(x,y);if(p)div.select(p);}
   else if(mode==='object'){turn+=dx*.013;tilt+=dy*.013;}
   else if(orbit){
     anim=undefined;target.yaw=clamp(target.yaw-dx*.003,-.78,.78);
     target.pitch=clamp(target.pitch+dy*.003,-.49,.96);controls();
   }else if(mode==='river'||mode==='lens'||(mode==='home'&&eye.d>1.14))pointer(x,y);
   else if(['read','home','ridge','edge'].includes(mode))shift(dx,dy);
   a.set(x,y);
 };
 canvas.onpointercancel=e=>{fingers.delete(e.pointerId);tracked=false;};
 canvas.onpointerleave=()=>{if(!fingers.size&&!modal()){if(mode!=='river')tracked=false;hover=-1;}};
 canvas.onpointerup=e=>{
   if(!fingers.delete(e.pointerId)||modal()||orbit||drag>7)return;
   const x=e.clientX,y=e.clientY,chosen=pick(x,y);
   if(chosen!==-1){command('pick'+chosen);return;}
   const pt=hit(x,y);
   if(mode==='home'||mode==='read'||mode==='ridge'||mode==='lens'){
     if(pt){
       const near=(point:Point)=>Math.hypot(pt[0]-point[0],pt[1]-point[1])<Math.min(.024,.046*eye.d);
       if(mode==='home'&&near(station))go('read');
       else if(mode==='home'&&near(mountain))go('ridge');
       else if(mode==='home'&&near(nose))go('edge');
       else if(mode==='home'&&(near(centre)||near(riverSide)))go('river');
       else zoom(.46,pt);
     }else if(x<host.clientWidth*.18&&mode==='home')go('window');
   }else if(mode==='object')turn+=.52;
   else if(mode==='valley')backOne();
   else if(mode==='lock'&&down===1)command('turn');
   else if(mode==='edge')command('old');
   else if(mode==='river'&&progress>.985)go('divide');
 };
 canvas.onwheel=e=>{e.preventDefault();if(!modal()){touch();zoom(Math.exp(clamp(e.deltaY*.00163,-1,1)),hit(e.clientX,e.clientY));}};
 window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||see.shown())return;
    if(e.key==='Escape'){e.preventDefault();backOne();return;}
    if(e.key==='?'||e.code==='KeyH'||e.code==='KeyI'){command('info');return;}
    if(!guide.hidden||e.target instanceof HTMLButtonElement)return;
    if(code[e.code]){
      e.preventDefault();if(!e.repeat)command(code[e.code]);return;
    }
    if(e.key==='+'||e.key==='=')zoom(.71,[aim.x,aim.y]);
    if(e.key==='-')zoom(1.4);
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();touch();
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    if(mode==='object'){turn+=.33*dx;tilt+=.3*dy;}
    else if(mode==='divide')terrain.set(terrain.crest()+dx*.106);
    else if(mode==='measure')div.adjust(dx*100);
    else if(mode==='globe'){
      guess=[clamp(guess[0]-3*dy,50,89),clamp(guess[1]+6*dx,A[1],B[1])];tight=false;thread=0;globe.tie(guess);controls();
    }else if(mode==='river')goal=clamp(goal+(dx-dy)/36);
    else if(mode==='lock'){spin=false;wheel=clamp(wheel+dx*.055);controls();}
    else if(down)glance=clamp(glance-.18*dx,-1.15,1.15);
    else shift(-88*dx,-88*dy);
 });
 function pin(i:number,s:string,pt:number[]){
   const p=pins[i];
   if(p.textContent!==s)p.textContent=s;
   p.hidden=!s||pt[0]<0||pt[0]>1||pt[1]<0||pt[1]>1;
   p.style.left=clamp(pt[0]*100,12,88)+'%';p.style.top=clamp(pt[1]*100,11,86)+'%';
 }
 function status(text:string){
   if(name.textContent!==text)name.textContent=text;
 }
 function tick(ms:number){
   if(see.shown()){last=ms;see.draw();requestAnimationFrame(tick);return;}
   const dt=last?Math.max(0,(ms-last)/1000):0;
   last=ms;time+=dt;u.clock.value=time;
   const alpha=1-Math.exp(-dt*7.5);
   if(!down){
     if(anim){
        const t=ease((time-anim.at)/anim.period);
        for(const key of Object.keys(eye) as (keyof View)[])eye[key]=mix(anim.from[key],target[key],t);
        if(t===1){anim=undefined;if(mode==='valley'||mode==='lock')going=true;}
     }else for(const key of Object.keys(eye) as (keyof View)[])eye[key]=mix(eye[key],target[key],alpha);
   }
   const prev=down;
   down=clamp(down+(going?1:-1)*Math.min(1500,1000*dt)/flightMs);
   if(down===0&&prev>0){const dest=returnTo??(atLock?'divide':'river');returnTo=undefined;go(dest);}
   if(down===1&&prev<1){controls();if(atLock)tell('Поверните ворот по часовой стрелке.',5);}
   cam.near=clamp(eye.d*.004,.00005,.015);cam.updateProjectionMatrix();
   const zoomed=eye.d<.34;
   let landscape=0;
   if(down>0){
     const f=flight({x:bend[0],z:bend[1],yaw:0,distance:.124,pitch:Math.PI*.5-.15},1,down,glance);
     room.rotation.x=-Math.PI/2;
     if(atLock)room.position.set(bend[0]-summit[0],0,bend[1]+summit[1]);else room.position.set(0,0,0);
     cam.position.fromArray(f.position);cam.near=clamp(cam.position.y*.083,.00004,.004);cam.updateProjectionMatrix();
     cam.lookAt(...f.aim);cam.rotateY(f.glance);landscape=f.landscape;
   } else {
     room.rotation.x=0;room.position.set(0,0,0);
     const d=eye.d*Math.cos(eye.pitch);
     cam.position.set(eye.x+Math.sin(eye.yaw)*d,eye.y+eye.d*Math.sin(eye.pitch),eye.z+Math.cos(eye.yaw)*d);
     cam.lookAt(eye.x,eye.y,eye.z);cam.rotateZ(eye.roll);
   }
   cam.updateMatrixWorld();
   room.visible=landscape<1;
   furniture.visible=eye.d>.41;
   lamp.visible=!furniture.visible&&!down;
   showValley(landscape);
   valleyLight.visible=landscape>0;
   works.basin.visible=atLock&&landscape>.55;
   works.basin.scale.y=.0001*ease((landscape-.55)/.19);
   if(works.basin.visible)works.update(wheel,time);
   if(mode==='lock'){
     if(spin){wheel=clamp(wheel+dt*.139);if(wheel===1){spin=false;controls();}}
     status(down===1?'Вышний Волочёк  ·  '+(wheel<.18?'Закрываем ход к Тверце':wheel<.62?'Вода поднимает барку':wheel<.78?'Открываем выход':'По Цне в сторону Невы'):'Вышний Волочёк · реконструкция');
   }
   terrain.casework.visible=mode==='divide';
   if(mode==='divide'){
     terrain.move(time);status(terrain.message());
   }
   div.layer.visible=mode==='measure';
   if(mode==='measure')status(div.update(dt));
   sheet.sheet.visible=mode==='chart';
   const held=mode==='globe'?2:mode==='object'?picked:-1;
   if(held!==-1)lift=Math.min(1,lift+dt*1.57);
   for(const [i,g] of desk.groups.entries()){
      const [x,y,z,yaw]=desk.locations[i];
      const k=i===held?ease(lift):0;
      g.visible=!(mode==='divide'||i===0&&mode==='lens'||i===1&&mode==='measure');
      g.position.set(mix(x,0,k),mix(-.446+y,i===2?-.339:-.204,k),mix(z,.49,k));
      const mag=i===2?1:clamp(.157/desk.scale[i],.92,3.15);
      g.scale.setScalar(mix(1,mag,k));
      g.rotation.set(k*(i===2?0:.57+tilt),mix(yaw,turn,k),0,'YXZ');
      desk.shades[i].visible=g.visible&&i!==held;
   }
   globe.thread.visible=globe.knot.visible=mode==='globe';
   if(mode==='globe'){
      if(tight&&thread<1){
        thread=clamp(thread+dt*.82);
        globe.tie(along(guess,half,ease(thread)));
      }
      globe.g.quaternion.copy(globe.pose);globe.g.rotateOnWorldAxis(new V(0,1,0),swivel);
      const w=tight?along(guess,half,ease(thread)):guess;
      status((tight&&thread>=1?'Кратчайший путь  ·  ':'С булавкой  ·  ')+printed(routeLength(w))+' км');
   }
   if(mode==='river'){
      const previous=progress;
      progress+=clamp(goal-progress,-dt*.164,dt*.164);
      if(progress!==previous||!tracked){
        const spot=route.getPoint(progress);jump([spot.x,spot.y]);still=1;
      }
      if((previous<town&&progress>=town)||(previous<1&&progress===1)||previous>=town&&progress<town)controls();
      status(progress>=.999?'Вышний Волочёк  ·  Дальше вода уходит в другую сторону':progress>=town?'Тверца  ·  Вверх против воды':'Волга  ·  Идите к Твери');
   }
   const moving=Math.hypot(tip.x-aim.x,tip.y-aim.y);
   const speed=ease(moving/.085);
   const close=zoomed? .0008:.004;
   if(moving>close||!tracked)still=0;else still+=dt;
   const strength=ease((still-.078)/.43);
   u.awake.value=mix(u.awake.value,strength,alpha);
   u.trace.value=mode==='river'?1:0;
   tip.lerp(aim,1-Math.exp(-dt*15));
   const detail=1-ease((eye.d-.104)/.236);
   u.definition.value=detail;
   u.flatten.value=mode==='ridge'?0:detail;
   tip.z=.00061+speed*.012+(1-u.flatten.value)*(.0038+u.awake.value*.0132*ease(1-tip.distanceTo(rect(mountain))/.068));
   u.tip.value.copy(tip);
   const usingGlass=mode==='lens'&&eye.d<.55;
   u.glass.value=usingGlass?eye.d*Math.min(.185,.246*aspect):0;
   u.lens.value.set(tip.x,tip.y);
   const active=['home','read','river','edge','old','ridge','lens'].includes(mode)&&!down&&hover<0;
   u.palm.value.copy(pose(tip,u.glass.value,time,speed,eye.d,active));
   wave(time);
   const proof=plate.update(eye.x,eye.y,eye.d,dt,aspect);
   audio.update((tracked&&speed<.025&&active)||spin||mode==='measure'&&started,speed,Math.max(landscape,mode==='river'?.31:mode==='divide'?.22:0));
   for(const p of pins)p.hidden=true;
   if(!anim&&!down&&guide.hidden&&!see.shown()){
     if(mode==='measure'){pin(0,'Петербург',anchor('west')());pin(1,'Чукоцкой Нос',anchor('east')());}
     if(mode==='globe'){pin(0,'Петербург',anchor('a')());pin(1,'Край карты',anchor('b')());}
     if(mode==='river'&&time<showUntil+3){pin(0,progress<town?'Тверь':'Вышний Волочёк',anchor(progress<town?'tver':'summit')());}
   }
   if(selected==='cover')copy.classList.add('laid');
   const h=hint.textContent&&time<showUntil&&!modal()&&!anim;
   hint.hidden=!h;
   if(h){
     const pt=hover>=0?anchor(String(hover))():mode==='home'||mode==='read'||mode==='ridge'||mode==='edge'?projected(tip,cam):[.5,.26];
     hint.style.left=clamp(pt[0]*host.clientWidth,hint.offsetWidth*.5+8,host.clientWidth-hint.offsetWidth*.5-8)+'px';
     const y=pt[1]*host.clientHeight;
     const floor=mode==='home'&&!started&&time<6?caption.offsetHeight*.73:mode==='home'||mode==='table'?14:name.offsetHeight+host.clientHeight*.028;
     const high=y-hint.offsetHeight-28;
     hint.style.top=clamp(high<floor?y+26:high,floor,host.clientHeight-hint.offsetHeight-78)+'px';
   }
   caption.style.opacity=started||time>6?'0':'1';
   name.hidden=!name.textContent||!!anim||!guide.hidden;
   dock.hidden=!!anim||!guide.hidden||down>0&&down<1;
   see.draw();renderer.render(scene,cam);
   $('.geo-loading').hidden=true;
   canvas.dataset.calls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);
   canvas.dataset.ready=proof?'proof':'yes';canvas.dataset.mode=mode;canvas.dataset.down=down.toFixed(2);
   requestAnimationFrame(tick);
 }
 tell('Покажи, где мы. Веди указку.',7);controls();requestAnimationFrame(tick);
}
