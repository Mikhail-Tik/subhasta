import * as T from 'three';
import { PRODUCT_NAME } from '../brand';
import { makeSky } from './sky';
import { wardrobe } from './skins';
import { ease, pad, type Look } from './outdoors';
import { fromChair, sights } from './seat';
import { fromSpace, landing } from './return';
import { engine, soundtrack } from './sound';
import { chapter, length, lineAt, load, stamp, screenStep, externalLaunch } from './time';
import { cards, locationLabel, paper, where } from './journal';
import { SLOW_FRAME } from '../globe/flight';

const style=`
#e2{position:fixed;inset:0;background:#05080c;color:#f7f0e0;font:15px/1.5 Manrope,system-ui,sans-serif;isolation:isolate;overflow:hidden;user-select:none}
#e2 *{box-sizing:border-box}
#e2 canvas,#e2 .eyelid{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#e2 canvas{cursor:grab}#e2 canvas:active{cursor:grabbing}
#e2 .eyelid{pointer-events:none}
#e2 button,#e2 a{border:0;background:transparent;cursor:pointer;color:inherit;font:inherit;text-decoration:none;padding:7px 12px;border-radius:4px;white-space:nowrap}
#e2 button:hover,#e2 a:hover,#e2 button:focus-visible{background:#e7cba41e;color:white}
#e2 [hidden]{display:none!important}
#e2 footer{position:absolute;inset:auto 0 0;font-size:14px;letter-spacing:.02em}
#e2 footer>nav{background:#080c10eb;max-height:108px;transition:opacity .36s,max-height .36s,padding .36s}
#e2.quiet footer>nav{opacity:0;max-height:0;padding-block:0;pointer-events:none;overflow:hidden}
#e2.quiet canvas{cursor:none}
#e2 .line{background:linear-gradient(transparent,#040910d9);padding-bottom:12px!important;text-shadow:0 1px 4px #000}
#e2 nav{display:flex;align-items:center;gap:6px;margin:0 auto;padding:6px 1.8vw;max-width:1820px}
#e2 .time{font:13px monospace;letter-spacing:.06em;color:#d6d9d4;white-space:nowrap}
#e2 input{min-width:60px;flex:1;accent-color:#f5b86b;height:3px;cursor:pointer}
#e2 .label,#e2 small{color:#e0bc87;letter-spacing:.13em;text-transform:uppercase;font:12px/1.5 monospace}
#e2 .line{padding:10px 3vw 3px;text-align:center;font-size:clamp(14px,1.24vw,22px);font-family:Georgia,serif}
#e2 .line a{color:#efbf82;font:14px monospace}
#e2 article{position:absolute;bottom:14%;left:5%;padding:24px 30px;max-width:min(90vw,530px);background:linear-gradient(115deg,#0a1016ed,#101a20cc);border-left:2px solid #d9aa6e}
#e2 h1,#e2 h2{font:normal clamp(34px,3.1vw,62px)/1.1 Georgia,serif;letter-spacing:-.025em;margin:12px 0;color:#fff6e7}
#e2 article p{color:#ccd2d0;font-size:14px;max-width:390px}
#e2 article button{color:#241c17;background:#efc28c;padding:10px 18px;margin-top:6px}
#e2 article button:hover{background:#f7d4a6;color:#221b0e}
#e2 aside{position:absolute;right:3vw;bottom:13%;max-height:80%;width:min(510px,94vw);padding:26px;background:#10191efa;box-shadow:0 12px 68px #03070a88;border:1px solid #ecd6b042;overflow:auto}
#e2 aside h2{font-size:32px}
#e2 aside p{font:19px/1.56 Georgia,serif;user-select:text}
#e2 aside a{display:block;text-decoration:underline;color:#f1c687;white-space:normal;padding:4px 0}
#e2 aside .close{float:right}#e2 aside nav{padding:15px 0 0;flex-wrap:wrap}
#e2 aside nav button{font-size:14px;background:#e7cba411}
@media(max-width:880px){#e2 footer{font-size:12px}#e2 footer>nav{background:#080c10eb;max-height:108px;transition:opacity .36s,max-height .36s,padding .36s}
#e2.quiet footer>nav{opacity:0;max-height:0;padding-block:0;pointer-events:none;overflow:hidden}
#e2.quiet canvas{cursor:none}
#e2 .line{background:linear-gradient(transparent,#040910d9);padding-bottom:12px!important;text-shadow:0 1px 4px #000}
#e2 nav{gap:2px;flex-wrap:wrap}#e2 nav button{padding:4px}#e2 .line a{font-size:11px}#e2 .time{font-size:11px}#e2 article{padding:14px;max-height:79%;overflow:auto}}
`;
const fresh=():Look=>({yaw:0,pitch:0,walk:0,strafe:0,side:false,zoom:1});
const clamp=T.MathUtils.clamp;

export async function flight(host:HTMLElement,view:string|null){
  const clip=view==='transition',start=clip?118:0,end=clip?127:length;
  let t=start,playing=false,sight=-1,caught=false,look=fresh(),moving=false;
  let sound:ReturnType<typeof engine>|undefined, muted=false;
  let last=0,hold=false,dirty=true,passes=0,wasPlaying=false,selected=0,manual=false;
  const stage=document.createElement('div');stage.id='e2';
  stage.innerHTML=`<style>${style}</style>
    <div class="eyelid"></div>
    <footer><div class="line" hidden></div><nav>
      <button id="run">Начать</button><span class="time"></span>
      <input aria-label="Время сцены" type="range" min="${start}" max="${end}" step=".05" value="${start}">
      <button id="speaker">Звук</button><button id="side">Со стороны</button>
      <button id="focus">Взгляд</button><button id="notes">Источники</button>
    </nav></footer>
    <article><small>12 апреля 1961 · ${clip?'09:21 МСК':'Тюра-Там'}</small>
      <h1>${clip?'Земля в окне':'«Восток»'}</h1>
      <p>${clip?'От глобуса '+PRODUCT_NAME+' до правого иллюминатора.':'Четыре минуты от стартовой площадки до Смеловки. Поверните взгляд мышью или пальцем. Коснитесь того, что хочется рассмотреть.'}</p>
      <button id="begin" disabled>Подготовка…</button>
      ${clip?'':'<p><a style="color:inherit" href="?view=zhizn#gagarin">Весь путь из кресла</a></p>'}</article>
    <aside hidden></aside>`;
  host.appendChild(stage);
  const find=<E extends HTMLElement=HTMLButtonElement>(selector:string)=>stage.querySelector<E>(selector)!;
  const run=find('#run'),begin=find('#begin'),side=find('#side'),focus=find('#focus'),notes=find('#notes'),speaker=find('#speaker');
  const range=find<HTMLInputElement>('input'), clock=find('span'),article=find('article'),aside=find('aside');
  const caption=find('.line'), lid=find('.eyelid');
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Реконструкция полёта «Востока». Клавиши WASD, пробел, V, P, I и цифры 1–6.');
  stage.prepend(canvas);
  const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);dirty=true;};
  resize();addEventListener('resize',resize);
  const [sky,assets]=await Promise.all([makeSky(renderer,window.__CHRONO_TEX??'tex/'),clip?null:wardrobe()]);
  const gantry=assets&&pad(assets),fieldView=assets&&landing(assets);
  const cabin=fromChair(renderer,sky),space=fromSpace(sky);
  const peak={triangles:0,calls:0};
  // Compile the different lighting, optics, shadow and skinned-material
  // variants before liftoff. Keep the real render target formats and normal
  // draw budgets. Do not put a shader compilation in the middle of a cue.
  const preparedAt=performance.now();
  canvas.style.visibility='hidden';
  // The rigid cabin has one depth/occlusion cache. Leave the hatch in it
  // while we are on the pad, so the first frame at 60 s can reuse it.
  const views=clip?[120,126]:[135,167,120,187,211,226,235,38,98,61];
  for(const [i,at] of views.entries()) {
    begin.textContent='Подготовка · '+(i+1)+' / '+views.length;
    renderer.info.reset();
    if(at===38||at===98)gantry!(renderer,at,look);
    else if(at===187)space(renderer,at,look);
    else if(at>206)fieldView!(renderer,at,look);
    else cabin(at,look,-1,false);
    const {triangles,calls}=renderer.info.render;
    peak.triangles=Math.max(peak.triangles,triangles);
    peak.calls=Math.max(peak.calls,calls);
    await new Promise(requestAnimationFrame);
  }
  const preparationMs=Math.round(performance.now()-preparedAt);
  canvas.style.visibility='visible';
  let pen=new T.Vector3(), message='',lastCaption='',slow=0;
  let lastAction=performance.now(),quietPose=false;
  const label=(el:HTMLElement,str:string)=>{if(el.textContent!==str)el.textContent=str;};
  const updateClock=()=>{
    range.value=String(t);
    label(clock,stamp(t-start)+' / '+stamp(end-start));
  };
  const reveal=()=>{
    quietPose=false;lastAction=performance.now();
    if(stage.classList.contains('quiet')){
      updateClock();
      stage.classList.remove('quiet');
    }
  };
  for(const event of ['pointermove','pointerdown','wheel','keydown','focusin'])
    addEventListener(event,reveal,{passive:true});
  function controls(now:number){
    const hide=quietPose||playing&&!hold&&aside.hidden&&article.hidden&&now-lastAction>2100;
    if(hide!==stage.classList.contains('quiet'))stage.classList.toggle('quiet',hide);
    if(quietPose)for(const effect of stage.getAnimations({subtree:true}))effect.finish();
  }
  let remote:boolean|null=null;
  const outside=()=>externalLaunch(t,remote);
  const seat=()=>t>=60&&t<206&&!outside();

  const pageOf=(at:number)=>cards.reduce((n,[from],i)=>at>=from?i:n,0);
  function setPlay(next:boolean){
    if(next){
      if(t>=end)seek(start);
      article.hidden=true;aside.hidden=true;
      if(!sound&&!muted&&typeof AudioContext!=='undefined')sound=engine();
      if(!muted)void sound?.start();
    }
    playing=next;last=performance.now();dirty=true;slow=0;reveal();
    sound?.update(t,playing&&!muted);
  }
  function resetLook(){
    look=fresh();remote=null;sight=-1;manual=false;dirty=true;
  }
  function seek(value:number){
    t=clamp(value,start,end);article.hidden=true;aside.hidden=true;
    resetLook();caught=false;passes=0;last=performance.now();
  }
  function backward(){
    aside.hidden=true;
    if(wasPlaying)setPlay(true);
    wasPlaying=false;dirty=true;
  }
  function choose(which:number){
    resetLook();if(t>=94&&t<105)remote=false;sight=which;manual=true;
    if(!aside.hidden)backward();
  }
  function book(i=pageOf(t)){
    if(aside.hidden){wasPlaying=playing;setPlay(false);}
    selected=clamp(i,0,cards.length-1);
    article.hidden=true;aside.hidden=false;
    const [,title,body,...sources]=cards[selected];
    const buttons=seat()?sights.map((s,j)=>`<button data-view="${j}">${s}</button>`).join(''):'';
    aside.innerHTML=`<button class="close">Закрыть</button>
      <small>12.04.1961 · ${selected+1} / ${cards.length}</small>
      <h2>${title}</h2><small>${locationLabel(t)}</small><p>${body}</p>
      ${sources.map(([id,text])=>`<a target="_blank" rel="noopener noreferrer" href="${typeof id==='number'?paper(id):id}">${text}</a>`).join('')}
      <nav>${buttons}</nav>
      <nav><button id="prev">Раньше</button><button id="later">Дальше</button><button id="home">По ходу полёта</button></nav>
      <p style="font:13px/1.5 Manrope, sans-serif;color:#c2c4be">Пробел — пауза. Мышь — поворот, колесо — приближение. WASD — шаг или взгляд. V — смена точки зрения. Цифры 1–6 — виды в кабине. P — взять или отпустить карандаш в тени.</p>`;
    find('.close').onclick=backward;find('#home').onclick=()=>{resetLook();backward();};
    find('#prev').onclick=()=>book((selected+cards.length-1)%cards.length);
    find('#later').onclick=()=>book((selected+1)%cards.length);
    for(const b of aside.querySelectorAll<HTMLButtonElement>('[data-view]'))b.onclick=()=>choose(Number(b.dataset.view));
    find('.close').focus({preventScroll:true});
  }
  function toggleSide(){
    const external=!(look.side||outside());resetLook();look.side=external;manual=true;
    if(t>=94&&t<105)remote=external;
  }
  function hand(){
    if(t>=151&&t<180){caught=!caught;choose(0);sound?.knock(690);}
  }
  function paint(){
    renderer.info.reset();
    if(t<60||outside())gantry!(renderer,t,look);
    else if(t>=206)fieldView!(renderer,t,look);
    else if((look.side&&t>=117)||(t>=184&&t<191&&!manual))space(renderer,t,look);
    else pen=cabin(t,look,sight,caught);
    const shake=load(t)*(outside()?.14:1);
    canvas.style.transform=shake?`scale(1.018) translate(${shake*Math.sin(113*t)*2.8}px,${shake*Math.cos(85*t)*3.5}px)`:'';
    const flare=Math.exp(-(((t-108.14)/.28)**2))*.78+Math.exp(-(((t-206)/.19)**2))*.77;
    const heat=ease(t,194,198)-ease(t,202,205),shade=ease(t,143,150)-ease(t,166,169);
    const dark=outside()?0:t>=60&&t<108?.30-.17*shake:t>=196&&t<=205?.09:shade*.37;
    const close=shake*.57;
    lid.style.background=`radial-gradient(ellipse,transparent 26%,rgba(0,0,4,${close+.08}) 85%),linear-gradient(rgba(255,247,224,${flare}) 0 0),linear-gradient(rgba(78,6,0,${heat*.24}) 0 0),linear-gradient(rgba(0,4,14,${dark}) 0 0)`;
    const text=lineAt(t);
    message=text?`<a target="_blank" rel="noopener" href="${paper(443)}">${text[3]} · с. ${text[2]}</a> «${text[4]}»`:
      t<5?'Тюра-Там · Взгляд техника, собирательный образ':
      t>=206&&t<213?'Около 7 км · Штатная катапульта. Под белым куполом спускается шар.':
      t>=214&&t<220?'Гагарин приземлился отдельно от корабля, на своём парашюте':
      t>=220&&t<225?'Смеловка · Взгляд работника полевого стана, собирательный образ':
      '';
    if(clip)message='';
    if(message!==lastCaption){caption.innerHTML=message;lastCaption=message;}
    caption.hidden=!message||!article.hidden;
    if(!stage.classList.contains('quiet'))updateClock();
    label(notes,where(t)+' · Источники');
    label(side,(look.side||outside())?'Из глаз':'Со стороны');
    side.hidden=clip||(seat()&&t<117&&(t<94||t>=105));
    focus.hidden=clip||!seat();label(focus,sight<0?'Взгляд':sights[sight]);
    label(run,playing?'Пауза':t>=end?'Сначала':t===start?'Начать':'Продолжить');
    label(speaker,muted?'Включить звук':'Без звука');
    const {triangles,calls}=renderer.info.render;
    peak.triangles=Math.max(peak.triangles,triangles);
    peak.calls=Math.max(peak.calls,calls);
    passes++;dirty=false;
  }
  const keys=new Set<string>();
  const settled=()=>!dirty&&(t<107.8||t>=206||(passes>=5&&!sky.earth.pending&&!sky.earth.refining));
  function frame(now:number) {
    const dt=Math.max(0,now-last)*.001;last=now;
    if(playing&&!hold){
      const old=t;
      slow=dt>SLOW_FRAME?slow+1:0;
      const step=screenStep(t,dt,slow);
      t=Math.min(end,t+step);
      if(old<60&&t>=60||old<100&&t>=100||chapter(t)===3&&chapter(old)<3||old<206&&t>=206)resetLook();
      if(t>=end)playing=false;
      dirty=true;
    }
    controls(now);
    if(keys.size){
      const dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
      const dz=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
      const step=Math.min(dt,.14);
      if(t<60){
        look.walk=clamp(look.walk+dz*step*2.1,-4,3.2);
        look.strafe=clamp(look.strafe+dx*step*2.1,-5.1,5.1);
      }else{look.pitch=clamp(look.pitch+dz*step,-1.18,1.18);look.yaw+=dx*step;}
      dirty=true;manual=true;
    }
    if(dirty){
      paint();sound?.update(t,playing&&!muted);
    } else if(!settled()){
      sky.refine();passes++;
      if(settled())paint();
    }
    requestAnimationFrame(frame);
  }
  range.oninput=()=>seek(Number(range.value));
  range.onpointerdown=()=>{hold=true;};
  const up=()=>{hold=false;};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  let x=0,y=0,drag=false;
  canvas.onpointerdown=e=>{
    x=e.clientX;y=e.clientY;moving=false;drag=true;canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    if(Math.hypot(e.clientX-x,e.clientY-y)<3&&!moving)return;
    moving=true;manual=true;
    look.yaw-=.0036*(e.clientX-x);look.pitch=clamp(look.pitch+.0036*(e.clientY-y),-1.4,1.4);
    x=e.clientX;y=e.clientY;dirty=true;
  };
  canvas.onpointercancel=()=>{drag=false;};
  canvas.onpointerup=e=>{
    drag=false;if(moving)return;
    const u=e.clientX/innerWidth,v=e.clientY/innerHeight;
    if(t>=151&&t<180&&(caught||Math.hypot(u-(pen.x+1)/2,v-(1-pen.y)/2)<.16)){hand();return;}
    if(!article.hidden){setPlay(true);return;}
    if(t<60)sound?.knock(282+u*400);
    if(seat()&&!look.side&&!(t>=184&&t<191&&!manual)){
      const hit=cabin.pick(u,v);
      if(hit===1){book(pageOf(80));return;}
      if(hit===3){book(pageOf(160));return;}
      if(hit===4){book(pageOf(60));return;}
      if(hit===5){book(pageOf(150));return;}
    }
    book(t<36?(v<.55?1:0):pageOf(t));
  };
  canvas.onwheel=e=>{look.zoom=clamp(look.zoom*Math.exp(-e.deltaY*.001),.74,2.7);dirty=true;};
  canvas.ondblclick=()=>{if(!aside.hidden)backward();resetLook();};
  begin.onclick=()=>setPlay(true);run.onclick=()=>setPlay(!playing);
  notes.onclick=()=>aside.hidden?book():backward();side.onclick=toggleSide;
  focus.onclick=()=>choose((sight+1)%sights.length);
  speaker.onclick=()=>{muted=!muted;setPlay(playing);};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){if(!aside.hidden)backward();else resetLook();return;}
    if(e.code==='KeyI'){notes.click();return;}
    if(!aside.hidden)return;
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)run.click();return;}
    if(e.code==='KeyV'&&!side.hidden)toggleSide();
    if(e.code==='KeyP')hand();
    if(/^Digit[1-6]$/.test(e.code)&&seat())choose(Number(e.code.slice(-1))-1);
    if(/^Key[WASD]$/.test(e.code))keys.add(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false);});
  Object.assign(window,{__flight:{
    peak,preparationMs,soundtrack,
    seek(value:number,clean=false){
      setPlay(false);seek(value);quietPose=clean;controls(performance.now());paint();
    },
    play(){setPlay(true);},pause(){setPlay(false);},
    get settled(){return settled();},get time(){return t;},get caught(){return caught;},
    get looking(){return {sight,...look};},get pen(){return {x:pen.x,y:pen.y};},
    get frame(){const {triangles,calls}=renderer.info.render;return {triangles,calls};},
  }});
  paint();begin.disabled=false;begin.textContent=clip?'Смотреть переход':'Начать со звуком';
  requestAnimationFrame(frame);
}
