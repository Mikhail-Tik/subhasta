import { forecast } from './forecast';
import { notebook as worksheet } from './sheet';
import { guide, pin, type Pin, type View } from './guide';
import { hands } from './hands';
import { ladder } from './ladder';
import { pocket } from './pocket';
import * as T from 'three';
import { clamp, lerp, smoothstep, smoother } from '../core/math';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import { gardenStep, prepare } from './motor';
import { diveStep, SLOW_FRAME } from '../globe/flight';
import { grove, valley } from './grove';
import { picked, fruit, lighting, moonRay, quarter, sunRay, V } from './light';
import { flights, ledge, planet } from './orbit';
import { destinations, dropTime, fall, speeds } from './physics';
import { screen } from './screen';
import { ear } from './ear';

const swing=.64, times=[2.2,2.65,3.15,3.5,4.5,8,5];
const speedText=(i:number)=>String(speeds[i]).replace('.',',')+' км/с';
const home=new V(0,1.67,0);
const set=(el:HTMLElement,msg:string)=>{if(el.textContent!==msg)el.textContent=msg;};

export async function newton(host:HTMLElement){
  document.title='Ньютон и яблоня · Физика';
  const ui=screen(host),sound=ear(),renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  renderer.setClearColor(0x080e1b);renderer.autoClear=false;renderer.info.autoReset=false;
  ui.root.prepend(renderer.domElement);
  set(ui.caption,'Вулсторп · сентябрь 1666 года');
  ui.tip.hidden=ui.panel.hidden=ui.action.hidden=true;
  const query=new URLSearchParams(location.search),place=query.get('study');
  const back=document.createElement('button');
  back.textContent='‹ К броску';back.dataset.id='story';
  const nav=ui.root.querySelector('nav')!;
  const controls=nav.querySelectorAll('button');
  for(const b of controls)b.hidden=true;
  nav.prepend(back);
  back.onclick=()=>{
    const from=document.referrer?new URL(document.referrer):null;
    if(window.history.length>1 && from?.origin===location.origin && from.pathname===location.pathname &&
       from.searchParams.has('all') && !from.searchParams.has('study'))window.history.back();
    else location.assign('?all#nyuton');
  };
  nav.style.flexWrap='wrap';
  nav.style.justifyContent='flex-end';
  // The worksheet can open while textures and geometry are on their way.
  const help=guide(ui.root,context);
  ui.button('see').onclick=help.open;
  const sheet=worksheet(()=>{
    const going=sheet.desk.getAnimations({subtree:true}).filter(a=>a.playState==='running');
    going.forEach(a=>a.pause());help.open();
    help.panel.addEventListener('close',()=>going.forEach(a=>a.play()),{once:true});
  });
  ui.button('book').onclick=sheet.open;
  if(place==='page')sheet.open();
  const stop=new AbortController(),how={signal:stop.signal};
  const canvas=renderer.domElement;
  canvas.style.visibility='hidden';
  const calm=new Calm(renderer.getContext() as WebGL2RenderingContext,{pixels:CALM_PIXELS_4X,resize,...how});
  const cam=new T.PerspectiveCamera(),vantage=new T.PerspectiveCamera(),glass=new T.PerspectiveCamera(38,1,.01,8);
  const scene=new T.Scene(),front=new T.Scene(),light=lighting();
  const loading=Promise.all([quarter(),planet(renderer,light)]);
  const garden=grove(light),held=picked(light);
  function lights(s:T.Scene){
    const sun=new T.DirectionalLight(0xffda8b,3.5);sun.position.copy(sunRay);
    s.add(sun,new T.HemisphereLight(0xffebd5,0x9a5b41,1.21));
  }
  lights(scene);lights(front);
  const notebook=pocket(light);front.add(notebook);
  const fields=valley(light);scene.add(garden.world,light.sky,fields); const rock=ledge();front.add(held,rock);
  const [luna,earth]=await loading;
  scene.add(luna.moon);
  const orbit=ladder(ui.root,light,earth,luna,()=>pause(false));
  const guess=forecast(scene);
  const pair=hands(ui.root,garden.world,light,()=>sound.hit('thud'),()=>pause(false));
  ui.button('hands').onclick=()=>{
    align=returningHome=false;drop=-1;focus=0;goal.copy(home);eye.copy(home);pitch=.082;yaw=0;zoom=49;fly=false;pair.enter();
  };
  const era=ui.root.querySelector<HTMLElement>('.phy-where small')!;
  let returningHome=false;

  function resize(){
    const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
    renderer.setPixelRatio(calm.ratio(w,h));
    renderer.setSize(w,h,false);
    for(const camera of [cam,vantage,glass]){camera.aspect=w/h;camera.updateProjectionMatrix();}
  }
  let pendingSize=false;
  resize();
  addEventListener('resize',()=>{pendingSize=true;},how);
  // Include the station lights and the cabin when linking the programs.
  orbit.objects.visible=true;
  await prepare(renderer,[scene,cam],[earth.scene,earth.camera],[front,glass],[orbit.overlay,glass]);
  orbit.objects.visible=false;
  await prepare(renderer,[earth.scene,earth.camera]);
  // compileAsync does not upload the skinned meshes. Submit them once before
  // the clock starts, in a single pixel cleared by the first garden frame.
  if(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}));
  const viewport=renderer.getViewport(new T.Vector4());
  const warm=new T.PerspectiveCamera(65,1,.1,300);
  warm.position.z=120;
  renderer.setViewport(0,0,1,1);
  pair.group.visible=true;
  renderer.render(scene,warm);
  orbit.objects.visible=true;
  renderer.render(earth.scene,warm);
  renderer.render(orbit.overlay,warm);
  pair.group.visible=orbit.objects.visible=false;
  renderer.setViewport(viewport);

  const eye=home.clone(),goal=home.clone(),keys=new Set<string>(),history=speeds.map(()=>0);
  let yaw=0,pitch=.082,zoom=49,walk=0,fly=false,focus=0,drop=-1,lift=0,ascent=false,align=false;
  let timeOnPeak=0,time=0,paused=false,audio=false,chosen=0,id=-1,elapsed=0,progress=0;
  let azimuth=0,tilt=0,scale=1,span=0,manual=false;
  const onHill=()=>lift===1 && ascent;
  const playing=()=>id>=0 && elapsed<swing+times[id]+(id===5?2.6:.9);
  const passTime=()=>elapsed-swing-times[5];
  const southView=()=>id!==5||manual?0:smoother(clamp((passTime()+2.55)/2.12))*(1-smoother(clamp((passTime()-1.28)/2.24)));
  const resetAngle=()=>{azimuth=tilt=0;scale=1;manual=false;};
  const idle=()=>paused||document.hidden||reading();
  function wake(){
    sound.enable(audio&&!idle());
    if(idle()){keys.clear();calm.rest();calm.begin(performance.now());}
    else calm.wake();
  }
  function listen(v:boolean){audio=v;ui.audio(v);wake();}
  function pause(v:boolean){paused=v;ui.pause(v);wake();captions();}
  const pauseOrPlay=()=>pause(!paused);
  function compare(){
    if(lift>0 || ascent||pair.active)return;
    returningHome=false;
    if(align && focus===1 && drop<0){drop=0;pause(false);return;}
    if(align && focus<1)return;
    guess.clear();drop=-1;align=true;goal.copy(home);fly=false;pause(false);
  }
  function travel(v:boolean){
    guess.clear();
    if(pair.active){pair.leave();yaw=0;pitch=.082;zoom=49;}
    if(orbit.active||orbit.visible){
      orbit.leave();returningHome=!v;resetAngle();
      align=false;focus=0;drop=-1;fly=false;pitch=.082;yaw=0;zoom=49;goal.copy(home);eye.copy(home);
      return;
    }
    returningHome=false;ascent=v;pause(false);
    if(!v){
      if(lift===0){
        align=false;drop=-1;goal.copy(home);eye.copy(home);pitch=.082;yaw=0;zoom=49;fly=false;
        focus=0;
      }
    }
  }
  function choose(i:number){
    chosen=i;
    for(const [j,btn] of ui.choices.entries())btn.setAttribute('aria-pressed',String(i===j));
  }
  function shoot(){
    if(!onHill()||orbit.visible)return;
    pause(false);
    id=chosen;elapsed=progress=0;
    if(!manual)resetAngle();
  }
  choose(0);
  ui.button('launch').onclick=shoot;
  ui.choices.forEach((b,i)=>b.onclick=()=>choose(i));
  ui.button('home').onclick=()=>travel(false);
  ui.button('hill').onclick=()=>travel(true);
  ui.button('ladder').onclick=()=>{if(!onHill())return;orbit.enter();returningHome=false;};
  orbit.button('backmoon').onclick=()=>travel(false);
  ui.button('pause').onclick=pauseOrPlay;
  ui.button('sound').onclick=()=>listen(!audio);
  ui.button('info').onclick=()=>ui.dialog.showModal();
  ui.button('close').onclick=()=>ui.dialog.close();
  ui.action.onclick=()=>{if(drop>=dropTime)ui.button('hands').click();else compare();};
  ui.tip.onclick=compare;
  function context():View{
    const at=(name:string,p:T.Vector3,camera:T.PerspectiveCamera=cam):Pin=>{
      const q=p.clone().project(camera);
      return {label:name,x:q.z<1?(1+q.x)*canvas.clientWidth/2:-1,y:(1-q.y)*canvas.clientHeight/2};
    };
    if(sheet.desk.open)return {place:'page',pins:sheet.pins(),moment:sheet.written?'written':undefined};
    if(pair.active){
      const pins=[at('Левое',pair.left.position),at('Правое',pair.right.position),at('Флажок',pair.flag.position.clone().add(new V(.06,.41,0)))];
      return {place:'hands',pins,moment:pair.landed?'landed':pair.flight>=0?'together':undefined};
    }
    const point=(name:string,p:T.Vector3)=>at(name,p,earth.camera);
    if(orbit.visible){
      if(orbit.cabin)return {place:'cabin',moment:orbit.free?'free':undefined,pins:[at('Яблоко',orbit.fruit.position,glass),{label:'Окно',x:innerWidth*.734,y:innerHeight*.45}]};
      const pins=[point('Яблоко',orbit.symbol.position)];
      if(orbit.step===1){
        pins.push(point('МКС',orbit.iss.position));
        if(orbit.ghost.visible)pins.push(point('Догадка',orbit.ghost.position));
        return {place:orbit.ghost.visible?'tangent':'station',pins,
          moment:orbit.released&&!orbit.ghost.visible?'outside':undefined};
      }
      if(orbit.step===2)pins.push(point('Спутник',orbit.sat.position),point('Экватор',orbit.reference.position));
      if(orbit.step===3)pins.push(point('Луна',orbit.moon.position));
      if(orbit.step!==2)pins.push(point('Земля',new V()));
      return {place:orbit.step===2?'sync':orbit.step===3?'moon':'ladder',pins};
    }
    if(onHill()){
      const pins=[];
      if(held.visible)pins.push(at('Яблоко',held.position,glass));
      if(earth.head.visible)pins.push(point('Полёт',earth.head.position));
      if(southView()>.5)pins.push({label:'Уступ',x:innerWidth*.938,y:innerHeight*.946});
      else pins.push(point('Вершина',earth.peak.localToWorld(new V().fromBufferAttribute(earth.peak.geometry.attributes.position,0))),
        pin('Скорость',ui.choices[chosen]));
      return {place:southView()>.5?'pass':'hill',pins};
    }
    if(lift>0)return {place:'rise',moment:ascent?undefined:'descent',pins:[lift<.39?at('Дом',new V(-13,5,-18)):{label:lift<.76?'Поля':'Земля',x:innerWidth*.52,y:innerHeight*.54},pin('Пауза',ui.button('pause'))]};
    const pins=[at('Яблоко',garden.hero.position),at('Луна',luna.moon.position)];
    if(focus<.34)pins.push(at('Яблоня',new V(-2.57,1.2,-9)));
    const fruitOnScreen=pins[0].x>0&&pins[0].x<innerWidth&&pins[0].y>0&&pins[0].y<innerHeight;
    if(!fruitOnScreen&&!ui.action.hidden)pins.push(pin('Найти',ui.action));
    return {place:drop>=dropTime?'ground':align?'compare':'garden',pins,
      moment:drop>=0&&drop<dropTime?'falling':!fruitOnScreen&&drop<0&&!align?'away':undefined};
  }
  const reading=()=>ui.dialog.open||help.panel.open||sheet.desk.open;
  // Reading is modal. Neither the wind nor the scene clock runs underneath it.
  const pages=new MutationObserver(wake);
  for(const d of [ui.dialog,help.panel,sheet.desk])pages.observe(d,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',wake,how);
  addEventListener('pagehide',e=>{
    sound.enable(false);
    if(e.persisted)return;
    renderer.setAnimationLoop(null);pages.disconnect();calm.dispose();stop.abort();
    earth.earth.dispose();earth.air.dispose();renderer.dispose();
  },how);
  addEventListener('pageshow',wake,how);
  const keysWalk=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyE','KeyQ'];
  addEventListener('keydown',e=>{
    if(reading())return;
    if(e.code==='Space'&&!(e.target instanceof HTMLInputElement)){e.preventDefault();if(!e.repeat)pauseOrPlay();}
    if(e.code==='Escape'&&!e.repeat){if(paused)back.click();else pause(true);return;}
    if(e.target instanceof HTMLInputElement||paused)return;
    if(orbit.active||pair.active)return;
    if(e.code==='Enter'&&!(e.target instanceof HTMLButtonElement))onHill()?shoot():compare();
    if(onHill()){
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')choose(clamp(chosen+(e.code==='ArrowLeft'?-1:1),0,6));
      return;
    }
    if(e.code==='KeyF'&&!e.repeat){fly=!fly;align=false;}
    if(keysWalk.includes(e.code)){keys.add(e.code);align=false;goal.copy(eye);}
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>keys.clear());
  let drag:{x:number;y:number;dist:number;fruit:boolean}|null=null;
  canvas.onpointerdown=e=>{
    if(paused)return;
    canvas.setPointerCapture(e.pointerId);
    const p=fruit.clone().project(cam);
    const near=align&&focus===1&&drop<0&&Math.hypot(e.clientX-(1+p.x)*innerWidth/2,e.clientY-(1-p.y)*innerHeight/2)<innerHeight*.21;
    drag={x:e.clientX,y:e.clientY,dist:0,fruit:near};
  };
  canvas.onpointermove=e=>{
    if(!drag||paused)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.x=e.clientX;drag.y=e.clientY;drag.dist+=Math.hypot(dx,dy);
    if(drag.dist<4)return;
    if(drag.fruit){
      const p=fruit.clone().project(cam);
      guess.predict(e.clientX*2/innerWidth-1-p.x,1-e.clientY*2/innerHeight-p.y);
      return;
    }
    if(orbit.active){orbit.drag(dx,dy);return;}
    if(onHill()){
      manual=true;azimuth-=dx*.005;tilt=clamp(tilt+dy*.003,-1.45,1.45);
    }else if(lift===0){
      align=false; yaw-=dx*.003; pitch=clamp(pitch+dy*.003,-1.46,1.46);
    }
  };
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerup=e=>{
    const click=drag && drag.dist<4; drag=null;
    if(paused||!click||lift!==0)return;
    const p=new V(e.offsetX/canvas.clientWidth*2-1,1-2*e.offsetY/canvas.clientHeight,0);
    if(pair.active){pair.place(cam,p.x,p.y);return;}
    const appleAt=garden.hero.position.clone().project(cam);
    if(align||Math.hypot(p.x-appleAt.x,p.y-appleAt.y)<.105){compare();return;}
    const dir=p.unproject(cam).sub(cam.position).normalize();
    if(dir.y<-.025){goal.copy(eye).addScaledVector(dir,-eye.y/dir.y);goal.y=eye.y;align=false;}
  };
  canvas.ondblclick=()=>{if(paused)return;if(orbit.active)orbit.reset();else if(onHill()){resetAngle();span=id<0?0:desired(id);}else if(!align){pitch=.082;yaw=0;zoom=49;}};
  canvas.onwheel=e=>{
    e.preventDefault();
    if(paused)return;
    if(orbit.active){orbit.zoom(e.deltaY);return;}
    if(onHill()){manual=true;scale=clamp(scale*Math.exp(.001*e.deltaY),.34,5);}
    else if(!lift){zoom=clamp(zoom+e.deltaY*.04,18,77);align=false;}
  };
  function move(dt:number) {
    const key=(...codes:string[])=>+codes.some(c=>keys.has(c));
    const forward=key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),side=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
    const delta=new V(side,0,-forward).applyAxisAngle(new V(0,1,0),yaw);
    if(keys.size)goal.copy(eye).addScaledVector(delta.normalize(),dt*3.4);
    goal.y=fly?clamp(eye.y+(key('KeyE')-key('KeyQ'))*dt*4,.4,26):home.y;
    const travelled=gardenStep(eye,goal,dt*(align?9:3.5),align);
    walk+=travelled*3.6;
    if(align){yaw*=Math.exp(-6*dt);pitch=lerp(pitch,.082,1-Math.exp(-6*dt));}
    focus=clamp(focus+dt*(align && eye.distanceTo(home)<.05?1/1.85:-1.66));
    if(drop>=0&&!paused){
      if(drop<dropTime && drop+dt>=dropTime)sound.hit('thud');
      drop+=dt;
    }
    if(travelled || !time)garden.silhouette.update(eye,walk);
  }
  const desired=(n:number)=>[0,.14,.36,.47,.82,1,1][n];
  function tick(dt:number){
    if(!paused){
      time+=dt;
      orbit.tick(dt);pair.tick(dt);
      if(returningHome&&!orbit.visible)ascent=false;
      lift=clamp(lift+dt*(ascent?1:-1)/6.2);
    }
    if(lift===0)move(dt);
    if(!paused)timeOnPeak=onHill()?timeOnPeak+dt:0;
    if(onHill() && !orbit.visible && !paused && id>=0){
      const before=elapsed;elapsed+=dt;
      if(before<swing && elapsed>=swing)sound.hit('sleeve');
      const end=swing+times[id];
      if(id===5 && before<end-.27 && elapsed>=end-.27)sound.hit('pass');
      progress=clamp((elapsed-swing)/times[id]); history[id]=Math.max(history[id],progress);
      if(!manual)span=lerp(span,desired(id),1-Math.exp(-dt*2.3));
      if(before<end && elapsed>=end && chosen===id && id<5)choose(id+1);
    }
    sound.update(orbit.visible?0:paused?.06:lerp(.45,id===5&&progress>.6?.075:.21,lift));
  }
  function captions(){
    const wide=!ascent && lift===0, hill=onHill(),focusOn=align && drop<0;
    const p=garden.hero.position.clone().project(cam);
    orbit.labels();
    set(era,orbit.active?'Орбиты · 2026':'Исаак Ньютон · 1666');
    ui.button('ladder').hidden=!hill||orbit.visible||southView()>.35;
    set(ui.button('hill'),'На гору');
    ui.button('hands').hidden=!wide || pair.active||align;
    if(pair.active){
      ui.panel.hidden=ui.tip.hidden=ui.action.hidden=true;
      ui.button('hill').hidden=ui.button('home').hidden=false;
      set(ui.where,'Две руки');set(ui.caption,'');return;
    }
    if(orbit.visible){
      ui.panel.hidden=ui.tip.hidden=ui.action.hidden=true;
      ui.button('hill').hidden=ui.button('home').hidden=false;
      set(ui.where,orbit.cabin?'Внутри МКС':orbit.step===1?'Рядом с МКС':orbit.step===2?'Одна точка':orbit.step===3?'У Луны':'Над Землёй');
      set(ui.caption,'');return;
    }
    const visible=p.z<1&&p.x>-.66&&p.x<.66&&p.y<.8&&p.y>-.46;
    ui.tip.hidden=!wide || align || drop>=0 || !visible;
    ui.tip.style.left=(50+p.x*50)+'%';ui.tip.style.top=`calc(${50-p.y*50}% + 2.2em)`;
    ui.panel.hidden=!hill || southView()>.37;
    ui.button('hill').hidden=ascent;ui.button('home').hidden=wide && !align && drop<0 && eye.distanceTo(home)<.2 && Math.abs(yaw)<.2;
    set(ui.where,hill?southView()>.79?'На вершине · к югу':'Гора · 100 км':lift?'Над Вулсторпом':'Вулсторп');
    let msg='',cta='';
    if(hill){
      if(id<0)msg='Бросьте яблоко вдоль горизонта';
      else if(elapsed<swing)msg=speedText(id);
      else if(id===5 && southView()>.54 && passTime()<.51)msg='';
      else if(progress<1)msg=id===5?'86 минут за 8 секунд':speedText(id)+' · '+Math.round(flights[id].duration*progress)+' с';
      else if(id===5)msg=elapsed<swing+times[id]+2.8?'Вернулось с севера!':'Яблоко падает. Земля уходит из-под него.';
      else if(id===6)msg='11,2 км/с · Уже не вернётся';
      else msg=destinations[id]+' · '+Math.round(flights[id].range!).toLocaleString('ru-RU')+' км';
    }else if(lift>0){if(ascent && lift>.25)msg='Эту гору Ньютон описал почти двадцать лет спустя';}
    else if(returningHome&&!align){msg='Она тоже падает?';}
    else if(focusOn && focus===1){cta='Отпустить яблоко';if(guess.set)msg='Голубой путь — если бы был толчок';}
    else if(drop>=dropTime){msg=drop<3.3?'Яблоко упало. А Луна?':'Почему не вбок? Почему не вверх?';cta='Две руки';}
    else if(!align && drop<0 && !visible)cta='Найти яблоко';
    else if(!align && time<3 && drop<0)msg='Сентябрьский вечер · реконструкция';
    if(paused)msg='Время остановлено';
    set(ui.caption,msg);set(ui.action,cta);ui.action.hidden=!cta;
  }
  const mountainView=()=>{
    const reach=1050*Math.exp(3.21*span)*scale*lerp(1,2.8,smoothstep(.67,1,span)),theta=lerp(1.15,Math.PI/2,smoothstep(.58,1,span))+azimuth;
    const target=new V(0,0,-308-1300*span).lerp(new V(0,-7250,0),smoothstep(.5,1,span));
    const e=clamp(lerp(.25,0,span)+tilt,-1.45,1.49);
    const p=new V(Math.sin(theta)*Math.cos(e),Math.sin(e),Math.cos(theta)*Math.cos(e)).multiplyScalar(reach).add(target);
    const centre=new V(0,-6371,0);
    if(p.distanceTo(centre)<6510)p.sub(centre).setLength(6510).add(centre);
    return {p,target};
  };
  function draw(){
    renderer.info.reset();renderer.clear();
    light.time.value=time;
    const fallTime=Math.min(dropTime,Math.max(0,drop)), after=Math.max(0,drop-dropTime);
    guess.draw(drop,align&&lift===0);
    garden.hero.position.copy(fruit);garden.hero.position.y-=fall(fallTime);
    garden.hero.position.y+=.064*Math.sin(Math.PI*clamp(after/.23));
    garden.hero.rotation.z=-fallTime*.37-clamp(after/.42)*.74;
    const close=smoother(focus)*(1-smoothstep(.03,.81,fallTime));
    const up=smoothstep(0,.305,lift),high=smoothstep(.34,.69,lift);
    const altitude=.00167*Math.exp(12.74*lift), length=altitude*1000;
    cam.position.copy(eye).lerp(new V(1.8+length*.19,length,-8+length*.48),up);
    cam.rotation.set(lerp(pitch,Math.asin(moonRay.y),smoother(focus)),yaw*(1-close),0,'YXZ');
    if(drop>0 && align)cam.rotation.x=lerp(Math.asin(moonRay.y),-.014,smoothstep(.12,.93,drop));
    if(lift){
      const out=cam.quaternion.clone();cam.lookAt(-1,0,-9);
      cam.quaternion.slerp(out,1-up);
    }
    cam.fov=lerp(lerp(zoom,Math.max(1.65,2.34/cam.aspect),close),42,up);
    pair.show(cam,time);
    cam.near=Math.max(.018,length*.005);cam.far=Math.max(1700,length*5);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    luna.moon.position.copy(cam.position).addScaledVector(moonRay,350);
    luna.moon.quaternion.copy(cam.quaternion);luna.soft.value=1-smoothstep(.55,1.5,time);luna.daylight.value=1;
    garden.high(high);light.dusk.value=smoothstep(.41,.81,lift);
    const blend=smoothstep(.685,1,lift),remote=mountainView();
    vantage.position.copy(cam.position).multiplyScalar(.001).lerp(remote.p,blend);
    vantage.lookAt(remote.target);vantage.quaternion.slerp(cam.quaternion,1-blend);
    const seat=southView()*blend;
    if(seat>0){
      // Logarithmic dolly from the west to a position above the summit,
      // then along the southbound tangent. A drag hands back the camera.
      const summit=new V(0,100.12,0);
      const dir=vantage.position.clone().sub(summit);
      const radius=dir.length()*Math.exp(-8.76*seat)*(1-seat);
      const bearing=Math.atan2(dir.x,dir.z)*(1-seat);
      const angle=Math.asin(dir.y/dir.length())*(1-seat)+.58*Math.sin(Math.PI*seat);
      vantage.position.set(Math.sin(bearing)*radius*Math.cos(angle),summit.y+radius*Math.sin(angle),Math.cos(bearing)*radius*Math.cos(angle));
      const gaze=remote.target.clone().lerp(summit,smoothstep(0,.32,seat));
      vantage.lookAt(gaze.add(new V(0,-.19*seat,-seat)));
    }
    const lens=lerp(lerp(39,15,smoothstep(.67,1,span)),48,seat);
    vantage.fov=lerp(cam.fov,Math.min(95,Math.max(lens,lens/vantage.aspect)),blend);vantage.updateProjectionMatrix();
    if(lift>.32){
      const distance=earth.pose(vantage,lerp(Math.max(altitude,vantage.position.y),.47,seat),smoothstep(.83,.99,lift),history,id,progress,seat);
      orbit.draw(glass,time);
      if(orbit.visible)for(const line of earth.trails)line.visible=false;
      if(!orbit.visible||earth.camera.position.length()<2.2)earth.earth.update(earth.camera,orbit.visible?(earth.camera.position.length()-1)*6371:distance);
      renderer.render(earth.scene,earth.camera);
      renderer.clearDepth();
    }
    if(lift<.83){
      garden.world.visible=lift<.62;fields.visible=lift>.32;
      light.sky.visible=lift<=.32;luna.moon.visible=lift<=.32;
      renderer.render(scene,cam);
    }
    const elbow=1-smoothstep(0,.23,lift)-smoothstep(0,.32,focus);
    notebook.visible=elbow>0 && lift<.23 && !fly&&!pair.visible;
    rock.visible=onHill()&&!orbit.visible;
    if(notebook.visible){
      held.visible=false;
      notebook.position.set(-.157*glass.aspect-.004,-.187-.155*(1-elbow)+.004*Math.sin(walk*2)+.0018*Math.sin(time*1.6),-.489);
      notebook.rotation.z=.03*Math.cos(walk)+.015*Math.sin(time*1.4);
      renderer.clearDepth();renderer.render(front,glass);
    }
    if(orbit.visible)orbit.after(renderer,glass);
    if(onHill()&&!orbit.visible){
      const ready=id<0||!playing(),returning=id===5 && progress>.94 && passTime()<1.34;
      const dt=elapsed-swing,near=dt-times[id];
      held.visible=ready || dt<.22 || returning;
      let t=ready?0:clamp(elapsed/swing);
      const x=Math.min(.27,.134*glass.aspect,Math.max(.005,.21*glass.aspect-.059));
      held.position.set(x+.064*Math.sin(t*Math.PI),-.102-.043*Math.sin(t*Math.PI)+.003*Math.sin(time*2),-.61+.11*Math.sin(t*Math.PI));
      held.rotation.set(.12,-.38+Math.sin(time*.7)*.21,-.38*Math.sin(t*Math.PI));
      if(!ready&&dt>0){
        t=smoother(dt/.22);held.position.lerp(new V(-.46,.057,-1.6),t);held.scale.setScalar(1-t);
      }else held.scale.setScalar(1);
      if(returning){
        const u=Math.max(0,near);
        held.visible=near>0;
        held.position.set(.108-.019*u,.004+.043*u-.051*u*u,-.535*u-1.36*u*u);
        held.scale.setScalar(1-smoothstep(.77,1.34,u));
        held.rotation.set(-1.55+u*4.9,-1.83+u*7.65,.84-u*2.63);
      }
      rock.material.uniforms.pass.value=returning?near:-2;
      if(ready && id>=0)held.position.y-=.23*(1-smoothstep(id===5?2.6:.9,id===5?3.1:1.34,near));
      held.position.y-=.26*(1-smoothstep(.0,.46,timeOnPeak));
      rock.material.uniforms.aspect.value=glass.aspect;
      rock.material.uniforms.throwTime.value=ready?-1:dt;
      renderer.clearDepth();renderer.render(front,glass);
    }
    captions();
  }
  for(const b of controls)b.hidden=false;
  if(place==='hands'){ui.button('hands').click();pair.tick(1.2);}
  if(place==='hill'||place==='orbit'){
    ascent=true;lift=1;timeOnPeak=1;
    if(place==='orbit'){orbit.enter();orbit.tick(1.7);}
  }
  garden.silhouette.update(eye,0);draw();
  canvas.style.visibility='';
  ui.root.dataset.ready='1';
  let slow=0;
  function loop(now:number){
    if(idle()){calm.rest();return;}
    const real=calm.begin(now);
    if(real===null)return;
    if(pendingSize){resize();pendingSize=false;}
    slow=real>SLOW_FRAME?slow+1:0;
    let dt=diveStep(real,real,slow);
    // Preserve the short contact and fly-by even on software rendering.
    if((drop>=0&&drop<1.12)||(pair.flight>=0&&pair.flight<.75)||(id===5&&passTime()>-.8&&passTime()<1.22))dt=Math.min(dt,.076);
    while(dt>1e-8){const d=Math.min(dt,1/30);tick(d);dt-=d;}
    draw();calm.end();
  }
  // Fixed clock for offline capture and frame-by-frame inspection. Same drawing and input as the live page.
  if(query.has('take')){
    Object.assign(window,{__newton:{frame:(dt:number)=>{
      const start=performance.now();
      while(dt>1e-8&&!idle()){const step=Math.min(dt,1/30);tick(step);dt-=step;}
      if(!idle()){if(pendingSize){resize();pendingSize=false;}draw();}
      const {calls,triangles}=renderer.info.render;
      return {ms:performance.now()-start,calls,triangles,lift,progress,elapsed,drop,id,orbit:orbit.step,cabin:orbit.cabin,pairs:pair.attempts,flight:pair.flight};
    }}});
  }else renderer.setAnimationLoop(loop);
}
