import type { BankMedia } from './media';
import { moment, finishAt } from './rite';
import { shelter } from './surfaceLight';
import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { smooth } from '../wind';
import { Walk, at, footing, endlines, pathAt, record, shore } from './walk';
import { roadside } from './roadside';
import { pilgrims } from './pilgrims';
import { traveller } from './traveller';
import { listening } from './listening';

const {sin,cos}=Math;
const style=`
body:has(.rm-host.river-active) .cg-switch,.rm-host:has(.rm-sheet:not([hidden])) .river-view .enter{display:none!important}
.rm-host.river-active > :not(canvas,.river-view){display:none!important}
.rm-host.river-active canvas{pointer-events:none}
.river-view{position:absolute;inset:0;z-index:25;pointer-events:none;color:#fff5df;line-height:1.35;font:16px/1.4 Manrope,sans-serif}
.river-view button{pointer-events:auto;cursor:pointer;background:#191919c4;color:#fff4db;border:1px solid #f6d9927a;padding:.65em 1.03em;font:500 15px/1.25 Manrope,sans-serif;border-radius:2em;touch-action:manipulation}
.river-view button:focus-visible,.river-view button:hover{border-color:#ffe5a9;background:#4c3926;outline:2px solid #fff1bf;outline-offset:2px}
.river-view .primary{color:#302215;background:#efcf92;border-color:#ffe5aa;font-weight:700}
.river-view .primary:hover{background:#ffe4ae}
.river-view .enter{position:absolute;bottom:max(15%,92px);left:3%;box-shadow:0 2px 15px #25140163}
.river-active .river-view{pointer-events:auto;touch-action:none;user-select:none;display:flex;align-items:center;flex-direction:column;justify-content:space-between;background:linear-gradient(#14120f61,transparent 15%,transparent 62%,#130e09a3 92%,#120d08d1)}
.river-view.chill{box-shadow:none}
.river-view[data-mode=ending]{background:linear-gradient(#14120f38,transparent 14%,transparent 75%,#130e0944)}
.river-view[data-mode=ending] .bar{transition:opacity .45s}
.river-view[data-mode=ending]:not(:hover):not(:focus-within) .bar{opacity:.18}
.river-view .story:empty{visibility:hidden}
.river-view .bar{width:95%;display:flex;gap:.55em;align-items:center;margin-top:2.8vh}
.river-view .bar span{margin-right:auto;font:500 20px Georgia,serif;text-shadow:0 1px 6px #17130d}
.river-view .story{width:min(92%,990px);text-align:center;margin-bottom:max(5vh,26px);text-shadow:0 1px 5px #130e08,0 1px 12px #201507}
.river-view .story div{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:1em}
.river-view .story p{color:#fff7e8;font:500 clamp(21px,2.1vw,36px)/1.17 'Cormorant Garamond',Georgia,serif;margin:.22em auto;max-width:29em;text-wrap:balance}
.river-view[data-mode=ending] .story:has([data-journey=again]) p{
 position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);margin:0;width:89%;
 font-size:clamp(17px,1.85vw,31px);font-weight:600;color:#3c2a20;text-shadow:0 1px 6px #fff3dc,0 0 12px #fff3dc}
.river-view small{display:block;color:#f5dbad;font-size:clamp(12px,1vw,16px);letter-spacing:.02em}
@media(max-width:959px){.river-view .enter{left:auto;right:3%;top:72px;bottom:auto!important}}
@media(max-width:720px){.river-view .bar span{font-size:15px}.river-view button{font-size:13px;padding:.63em .82em}.river-view .bar{gap:4px}.river-view .enter{bottom:23%}.river-view .story{margin-bottom:4vh}}
@media(max-height:470px){.river-view .story{margin-bottom:8px}.river-view .story div{margin-top:5px}.river-view button{font-size:12px}.river-view .enter{bottom:27%}}
`;

function buildWorld(parent:THREE.Group,data:RoomScene,clock:THREE.IUniform<number>){
  const root=new THREE.Group();
  root.name='Спуск к реке'; parent.add(root);
  const {sites,track,yard}=roadside(root,data,clock), drawBody=traveller(root);
  return {root,sites,track,yard,drawBody,company:pilgrims(root,data,clock)};
}

const button=(action:string,label:string,main=false)=>
  `<button type="button" data-journey="${action}" class="${main?'primary':''}">${label}</button>`;

function panel(w:Walk){
  const m=w.person, next=m?.id==='guard'?
    button('birches','Свернуть к берёзам')+button('next','По дороге'):button('next',w.mode==='meet'?'Пройти мимо':'Идти дальше');
  const story=(line:string,buttons:string,source='')=>
    `<small>${source}</small><p>${line}</p><div>${buttons}</div>`;
  if(m && w.mode==='meet')return story(m.who,button('talk','Заговорить',true)+next,'Собирательный образ по источникам');
  if(m && w.mode==='talk')return story('«'+m.words+'»',button('act',m.act,true)+next,m.who+' · собирательный образ по источникам, слова придуманы');
  if(m && w.mode==='hand')return story(m.find,next,m.id==='memory'?'ПВЛ, статья 6496 года · Перуна свергли до этого утра. Щепка и рассказчик — реконструкция.':'Реконструкция · '+m.who);
  if(w.mode==='shore'||w.mode==='choice'){
    const line=w.touched?'Холодно. Мокрые пальцы дрожат.':w.barefoot?'Песок холодит ступни.':'Дальше только вода.';
    const actions=(w.barefoot?'':button('shoes','Снять обувь'))+(w.touched?'':button('touch','Коснуться воды',true));
    return story(line,actions+button('river','Войти')+button('bank','Остаться на берегу'));
  }
  if(w.mode==='ending' && w.ending){
    if(w.elapsed>=finishAt)return story(record,button('again','Пройти ещё раз')+button('return','Вернуться к сцене'));
    if(w.elapsed<5.5)return story('','', 'Летопись упоминает молитву у реки. Порядок погружений — реконструкция.');
    const start=w.ending==='river'?45.6:6.1;
    return w.elapsed>start && w.elapsed<start+5.9?story(endlines[w.ending],''):'';
  }
  const line=w.time<6?'Я спускаюсь вместе со всеми. Войду ли в воду, ещё не знаю.':
    w.time>67 && w.time<73?(w.lane==='birches'?'В тени тише. Слышу, как ветки задевают рукава.':'Пение доносится из-за деревьев.'):
    w.time>114 && w.time<121?'За последними дворами открывается река.':'';
  return story(line,button('pace',w.moving?'Остановиться':'Продолжить путь'),
    !w.moving?'Потяните, чтобы осмотреться. A и D — шаг в сторону, S — назад.':'');
}

export function journey(parent:THREE.Group,data:RoomScene,clock:THREE.IUniform<number>,
    wave:THREE.Vector4, host:HTMLElement,signal:AbortSignal,camera:THREE.PerspectiveCamera,
    fog:THREE.Fog,sun:THREE.DirectionalLight,son:THREE.IUniform<number>,
    rite:THREE.IUniform<number>,pulses:(time:number,entered:boolean)=>void,media:BankMedia,child:THREE.Vector4){
  const overlay=document.createElement('section');
  overlay.className='river-view';
  overlay.setAttribute('aria-label','Прожить');
  const css=document.createElement('style');css.textContent=style;
  const view=document.createElement('div');
  view.className='story'; view.setAttribute('aria-live','polite');
  const bar=document.createElement('div');bar.className='bar';
  const gate=document.createElement('div');
  gate.innerHTML=button('begin','Прожить · 4 мин',true);
  gate.firstElementChild!.classList.add('enter');
  overlay.append(css,gate);host.append(overlay);
  const world=buildWorld(parent,data,clock);
  const light=shelter(world.root,clock);
  world.root.visible=false;
  let audio:ReturnType<typeof listening>|undefined,w:Walk|undefined;
  let back=false, yaw=0,pitch=0, previous=-1, phase=0, breath=-1, shoeTime=-5;
  const initialFog=fog.color.clone();
  const plainNear=fog.near;
  let cache='',barCache='', baseFog=fog.far, baseFov=camera.fov, baseNear=camera.near;
  let drag:{id:number,x:number,y:number,held:boolean}|null=null;
  const keys=new Set<string>();
  const resetLook=()=>{yaw=pitch=0;};
  const updateText=()=>{
    if(!w)return;
    const title=w.time<57?'На спуске':w.time<137?'Подол':w.ending==='river'&&w.elapsed<64?'В Днепре':'У воды';
    const header='<span>'+title+'</span>'+button('camera',back?'Из глаз':'Со спины')+
      button('audio',audio?.on?'Выключить звук':'Включить звук')+button('exit','Выйти');
    if(header!==barCache)bar.innerHTML=barCache=header;
    const content=panel(w);
    if(content!==cache)view.innerHTML=cache=content;
    if(overlay.dataset.mode!==w.mode)overlay.dataset.mode=w.mode;
    if(overlay.dataset.meeting!==(w.person?.id??''))overlay.dataset.meeting=w.person?.id??'';
    overlay.dataset.end=w.ending??'';
    overlay.dataset.view=back?'back':'eyes';
    overlay.dataset.lane=w.lane;
    overlay.classList.toggle('chill',w.ending==='river' && w.elapsed>1.5 && w.elapsed<6.7);
  };
  function leave(){
    if(!w)return;
    world.root.visible=false;
    w=undefined;keys.clear();audio?.enable(false);
    fog.color.copy(initialFog);fog.near=plainNear;fog.far=baseFog;camera.fov=baseFov;camera.near=baseNear;camera.updateProjectionMatrix();
    host.classList.remove('river-active');
    overlay.classList.remove('chill');
    overlay.replaceChildren(css,gate);overlay.dataset.mode='';
    wave.w=0;son.value=0;child.set(0,0,0,0);rite.value=-1;pulses(-1,false);
  }
  function action(a:string){
    if(a==='begin'||a==='again'){
      if(!w){initialFog.copy(fog.color);baseFog=fog.far;baseFov=camera.fov;baseNear=camera.near;}
      audio??=listening(media);audio.enable(a==='begin'||audio.on);
      world.root.visible=true;
      w=new Walk(); resetLook(); previous=-1;back=false;phase=0;breath=-1;shoeTime=-5;
      overlay.replaceChildren(css,bar,view);host.classList.add('river-active');
    }
    if(!w)return;
    if(a==='exit'||a==='return'){leave();return;}
    if(a==='pace')w.moving=!w.moving;
    if(a==='camera'){back=!back;resetLook();}
    if(a==='audio' && audio)audio.enable(!audio.on);
    if(a==='talk')w.speak();
    if(a==='act')w.act();
    if(a==='shoes'){w.barefoot=true;shoeTime=phase;}
    if(a==='touch')w.touch();
    if(a==='river'||a==='bank')w.decide(a);
    if(a==='next'||a==='birches')w.resume(a==='birches'?'birches':w.lane);
    if(!['audio','camera','pace'].includes(a))resetLook();
    if(a==="pace")previous=-1;
    updateText();
  }
  overlay.addEventListener('click',e=>{
    const cmd=(e.target as HTMLElement).closest('button')?.dataset.journey;
    if(cmd){e.stopPropagation();action(cmd);}
  },{signal});
  overlay.addEventListener('pointerdown',e=>{
    if(!w||(e.target as HTMLElement).closest('button'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,held:false};overlay.setPointerCapture(e.pointerId);
  },{signal});
  overlay.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.held && Math.hypot(x,y)<3)return;
    yaw-=x*.004; pitch=Math.max(-1.32,Math.min(.84,pitch-y*.004));
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,held:true};
  },{signal});
  overlay.addEventListener('pointerup',()=>{
    if(drag && !drag.held && w) {
      if(w.mode==='meet')action('talk');
      else if(w.mode==='walk')action('pace');
    }
    drag=null;
  },{signal});
  overlay.addEventListener('pointercancel',()=>{drag=null;},{signal});
  window.addEventListener('keydown',e=>{
    if(!w||e.altKey||e.metaKey||e.ctrlKey||e.code==='Tab')return;
    if(e.code==='Enter' && (e.target as Element)?.closest?.('button'))return;
    if(!['KeyA','KeyD','KeyW','KeyS','KeyV','KeyE','Space','Escape'].includes(e.code))return;
    e.stopImmediatePropagation();e.preventDefault();keys.add(e.code);
    if(e.repeat)return;
    if(e.code==='Escape')action('exit');
    else if(e.code==='KeyV')action('camera');
    else if(e.code==='Space' && w.mode==='walk')action('pace');
    else if(e.code==='KeyW'){
      if(w.mode==='walk'){w.moving=true;resetLook();}
      else if(w.person)action('next');
    }else if(e.code==='KeyE' && w.person)action(w.mode==='meet'?'talk':w.mode==='talk'?'act':'next');
  },{signal,capture:true});
  window.addEventListener('keyup',e=>keys.delete(e.code),{signal});
  window.addEventListener('blur',()=>{keys.clear();previous=-1;},{signal});
  document.addEventListener('visibilitychange',()=>{previous=-1;},{signal});
  signal.addEventListener('abort',()=>{leave();audio?.dispose();overlay.remove();},{once:true});
  function draw(now:number,allowed:boolean){
    if(!w) {gate.hidden=!allowed;return false;}
    const dt=previous<0?0:Math.max(0,(now-previous)/1000);
    previous=now;phase+=dt;
    const before=w.mode;
    w.advance(dt,Number(keys.has('KeyD'))-Number(keys.has('KeyA')),keys.has('KeyS'));
    if(before!==w.mode)resetLook();
    updateText();
    const ending=w.ending==='river';
    const shot=w.ending?moment(w.ending,w.elapsed):undefined;
    rite.value=shot?w.elapsed:-1;
    pulses(rite.value,ending);
    const s=w.time, side=w.side*smooth(0,2,(w.person?.at??shore)-s);
    const pos=at(s,w.lane,side);
    const forward=pathAt(s+.5,w.lane).sub(pathAt(s-.5,w.lane)).normalize();
    const right=new THREE.Vector3(-forward.z,0,forward.x);
    const f=at(s+1,w.lane,side).sub(at(s-1,w.lane,side));
    const slope=Math.atan2(f.y,Math.hypot(f.x,f.z));
    const looking=w.mode!=='walk'&&!!w.person;
    if(looking){
      const spot=world.sites[w.stopping]!.spot;
      forward.lerp(spot.clone().sub(pos).setY(0).normalize(),w.mode==='meet'?smooth(0,.65,w.elapsed):1).normalize();
    }
    const wet=w.mode==='choice'?smooth(0,1.1,w.elapsed)*smooth(3.5,2.16,w.elapsed):0;
    const shoes=smooth(0,.74,phase-shoeTime)*smooth(2.74,1.38,phase-shoeTime);
    if(s>=shore){
      forward.set(1,0,.075).normalize();
      pos.x+=1.055*wet;
      pos.y=.021-.079*wet;
    }
    son.value=shot?.son??0;
    if(w.ending==='bank' && shot){
      const c=shot.child;
      child.set(c.x-8.61,c.z-5.45,c.bed+.67,c.walk);
    }else child.set(0,0,0,0);
    const sight=w.mode==='walk' && !back && w.stopping>0 ?
      smooth(12,14.61,s)*smooth(17.9,15.63,s):0;
    if(sight>0)forward.lerp(new THREE.Vector3(3-pos.x,0,-1-pos.z).normalize(),sight).normalize();
    if(shot){
      forward.set(-sin(shot.yaw),0,-cos(shot.yaw));
      right.set(-forward.z,0,forward.x);
      pos.set(shot.x,shot.y-1.568,shot.z).addScaledVector(forward,-.116);
    }
    const waveTime=ending?w.elapsed:wet>0?w.elapsed:0;
    wave.set(pos.x,pos.z,waveTime,shot?shot.wet*shot.walking:0);
    if(shot && !ending && shot.child.walk>0)wave.set(shot.child.x,shot.child.z,w.elapsed,shot.child.walk);
    if(wet>0)wave.set(1.986,5.471,w.elapsed,-smooth(.91,1.22,w.elapsed)*smooth(3.4,2.15,w.elapsed));
    const footstep=ending?Math.floor(waveTime*1.31):Math.floor(s*1.65);
    audio?.update(s,footstep,w.ending,looking,w.elapsed,phase,shot?.walking??0,w.mode==='choice');
    const inhale=Math.floor((w.elapsed-1)/3.1);
    if(ending && w.elapsed<4 && inhale>breath){audio?.breath(w.elapsed);breath=inhale;}
    const bounce=(w.movingNow?.038*sin(s*10.2):0)+.012*sin(phase*1.94);
    const turn=Math.atan2(-forward.x,-forward.z);
    const strap=w.person?.id==='guard'?w.gesture:0;
    const bends=wet*.895+(shoes+strap)*.47;
    const base=pos.clone();base.y-=bends;
    const sunDir=sun.position.clone().sub(sun.target.position).normalize();
    world.drawBody(w,base,turn,back,sunDir,phase,shoes+strap,wet,shot);
    const brush=w.lane==='birches'?smooth(63.91,64.41,s)*smooth(65.12,64.52,s):0;
    world.track.userData.shoot.rotation.set(.079*brush,-.182*brush,0);
    world.track.visible=s<154.4 || Math.abs(yaw)>1.23 || back;
    world.yard.visible=s>34&&s<140;
    world.company(w,sunDir);
    for(const site of world.sites)site.update(w);
    const opening=smooth(11.6,14.84,s);
    fog.far=332+(baseFog-332)*opening+618*sight;
    fog.color.copy(initialFog).lerp(new THREE.Color(0xefdbc1),.96-.21*opening-.68*smooth(89,141,s));
    const third=back?1:0;
    const near=looking && w.mode!=='meet';
    camera.position.copy(base).addScaledVector(forward,back?-2.32:near?.19:.116);
    if(back)camera.position.addScaledVector(right,.51);
    camera.position.y+=1.568+bounce+third*.58;
    if(back){
      const behind=footing(camera.position.x,camera.position.z);
      camera.position.y=Math.max(camera.position.y,behind+1.09);
    }
    let aimPitch=w.mode==='walk'?Math.max(-.76,Math.min(.016,slope*.73-.137)):looking?-.091:-.18;
    if(looking){
      const site=world.sites[w.stopping]!;
      aimPitch+=Math.atan2(site.spot.y-pos.y,1.57)*.88;
      if(w.person?.id==='anxious')aimPitch-=.11;
    }
    if(w.mode==='hand')aimPitch-=w.gesture*(w.person?.id==='anxious'?.092:.268);
    if(w.person?.id==='memory' && looking)aimPitch-=.085;
    if(shot){
      aimPitch=back?-.064:shot.pitch;
      if(!back)camera.position.set(shot.x,shot.y,shot.z);
      else camera.position.y=Math.max(.62,camera.position.y);
    }
    if(sight>0)aimPitch+=(Math.atan2(3.17-camera.position.y,Math.hypot(pos.x-3,pos.z-5))-aimPitch)*sight;
    const tilt=aimPitch+pitch-.615*wet-(shoes+strap)*1.072-(back?.16:0);
    camera.rotation.set(THREE.MathUtils.clamp(tilt,-1.47,1.32),turn+yaw+(back?.134:0),.003*cos(4.8*s),'YXZ');
    camera.fov=back?57:near && !strap?48:shot?shot.fov:64-57.42*sight;
    const sub=ending&&!back?smooth(-.045,-.162,camera.position.y):0;
    fog.near=plainNear*(1-sub)+.13*sub;
    if(sub>0){
      fog.far=1/((1-sub)/fog.far+sub/4.14);
      fog.color.lerp(new THREE.Color(0x434f37),sub);
    }
    light(camera.position.y,w.elapsed,ending&&!back);
    camera.near=.034;camera.updateProjectionMatrix();
    return true;
  }
  return {draw,root:world.root};
}
