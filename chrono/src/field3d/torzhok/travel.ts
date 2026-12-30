import { question } from './call';
import { fieldNotes } from './look';
import { News, speech } from './news';
import type { Asked } from '../../story/courier/station';
import { arrows, Stroll } from './walk';
import { sound } from './sound';
import * as T from 'three';
import { byPost, choiceOf, finish as end, fork, roadTime, type Way } from './postroad';
import { sectionTime, duration, ease, sight, stop } from './route';

export function travel(canvas:HTMLCanvasElement, signal:AbortSignal) {
  const host=canvas.parentElement!, params=new URLSearchParams(location.search);
  const taking=params.get('take')==='1';
  const dialogue=!taking||params.get('dialogue')==='1';
  const news=new News();
  const stroll=new Stroll();
  const entry={x:.099,z:-4.03},walk=new Set<string>();
  const mark=new T.Vector3(), wagon=new T.Vector2(), white=new T.Vector2();
  let way:Way=taking&&params.get('mount')==='horse'?'horse':'post',returnStep=false;
  const line=document.createElement('div');
  line.dataset.postLine='';
  line.style.cssText='position:absolute;z-index:101;translate:-50% -50%;width:max-content;text-align:center;max-width:92%;color:#ffefd3;padding:.41em .77em;border-radius:5px;font:clamp(18px,1.68vw,32px)/1.33 var(--sans);background:#1c150ee0;text-shadow:0 1px 4px #130c06;pointer-events:none';
  line.hidden=true;host.append(line);
  const track=taking?null:sound(signal);
  let release=()=>{}, speaker='', reading=false, focus=0, paper=0, voiceUntil=0;
  let select:(e:PointerEvent)=>boolean=()=>false;
  const hint=document.createElement('button');
  hint.textContent='Реконструкция · Путь / пауза — пробел  ·  По двору — WASD  ·  Взгляд — мышь  ·  Вид — V  ·  Погладить коня — E  ·  Что я вижу — I';
  hint.style.cssText='position:absolute;z-index:105;left:50%;bottom:6%;transform:translateX(-50%);width:max-content;max-width:93%;font:17px/1.5 var(--sans);color:#fff0cd;text-shadow:0 1px 4px black;border:1px solid #efdcb366;background:#1c140ed9;border-radius:5px;padding:9px 20px;cursor:pointer';
  hint.className='way-start';
  if(!taking)host.append(hint);
  const style=document.createElement('style');
  // The regular room toolbar and item markers remain available in F-45.
  style.textContent='.rm-host[data-road] .rm{z-index:102!important;pointer-events:none}.rm-host[data-road] .rm>:not(.rm-talk,.rm-desk,.rm-sheet){visibility:hidden!important}.rm-host[data-road] .rm :is(.rm-talk,.rm-desk,.rm-sheet){pointer-events:auto}';
  style.textContent+=`
    .rm-host[data-road][data-explain] :is(.rm,.way-prompt,[data-post-line],.way-start){display:none!important;pointer-events:none!important}
    .rm-host[data-road] .rm-sheet{z-index:14;top:7%;bottom:7%;width:min(39rem,44vw);max-height:86%;background:#190f0af5}
    .rm-host[data-road] .rm:has(.rm-sheet:not([hidden])) :is(.rm-talk,.rm-desk){display:none}
    .rm-host[data-road] .rm-sheet details{font-size:clamp(15px,1.07vw,22px);line-height:1.44}
    .rm-host[data-road] .rm-talk-foot{flex-wrap:wrap;gap:6px 14px;white-space:normal;color:#ffdc9e}
    .rm-host[data-road] .rm-talk{width:34%;left:auto!important;right:2.35%;top:49%!important;translate:0 -50%!important;transform:none!important;max-height:88%;overflow:auto;padding:2.4% 1.65%;box-sizing:border-box;border-radius:6px;background:linear-gradient(110deg,#1d150fec,#18120edb);box-shadow:0 9px 46px #100a0694;text-shadow:0 1px 2px #000}
    .rm-host[data-road] .rm-talk .rm-talk-foot{letter-spacing:.02em;text-transform:none}
    .rm-host[data-road] .rm-talk :is(.rm-talk-reply,.rm-talk-line){font:600 clamp(23px,1.89vw,38px)/1.16 var(--serif);color:#ffefd2;margin:0 0 .6em}
    .rm-host[data-road] .rm-talk .rm-talk-opt{font:500 clamp(17px,1.31vw,31px)/1.34 var(--sans);padding:.34em 0;text-align:left;color:#ffe4b7}
    .rm-host[data-road] .rm-talk .rm-talk-opt:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:4px;color:white}
    .rm-host[data-road] .rm-talk .rm-talk-hush{font-style:italic}
    .rm-host[data-road] .rm-talk .rm-talk-foot{font:500 clamp(15px,1.2vw,28px)/1.35 var(--sans);border-top:1px solid #e6bc754f;padding-top:.7em}
    .rm-host[data-road] .rm-talk .rm-talk-who{width:100%;font:inherit}
    .rm-host[data-road] .rm-talk .rm-talk-foot button{font:inherit;color:#ffe3ad}
    .rm-host[data-road] .rm-talk .rm-talk-src{font:inherit;letter-spacing:normal;text-transform:none;text-decoration:underline;text-underline-offset:3px}
    .rm-host[data-road] .rm-talk::before{display:none}
    @media(min-width:821px) and (max-width:1150px){
      .rm-host[data-road] .rm-talk{padding:1.1% 1.35%}
      .rm-host[data-road] .rm-talk .rm-talk-opt{font-size:16px;line-height:1.21}
      .rm-host[data-road] .rm-talk :is(.rm-talk-reply,.rm-talk-line){font-size:17px;line-height:1.24}
    }
    .rm-host[data-road] .rm-talk-says{line-height:1.4}
    .rm-host[data-road] .rm-talk::before{background:radial-gradient(ellipse,#100d0aed 16%,#100d0ac7 48%,transparent 73%);inset:-24% -13%;backdrop-filter:none;-webkit-backdrop-filter:none;mask-image:none;border-radius:22%}
    @media(max-width:820px),(max-height:480px){
      .rm-host[data-road] .rm-sheet{width:auto;left:3%;right:3%;top:10%;bottom:4%}
      .rm-host[data-road] .rm-talk{width:94%;left:3%!important;top:auto!important;bottom:3%;translate:none!important;max-height:48%;overflow:auto;background:#160f0bd9;padding:12px;box-sizing:border-box}
      .rm-host[data-road] .rm-talk::before{display:none}
    }`;
  host.dataset.road='';
  host.append(style);
  const life={signal};
  let running=false, started=false, played=0, clock=0, previous=-1, stroking=-1, autoStop=true;
  let back:boolean|undefined, returning=false, shift=0, az=0, el=0, dragging=false, x=0, y=0, delta=0;
  let page=0, handover=0, free=0, eyeView=0;
  const passerby=question(host,signal,()=>roadTime(played),()=>canvas.focus({preventScroll:true}));
  const notes=fieldNotes(canvas,signal,on=>{
    reset();
    track?.freeze(on);
    canvas.dataset.inspect=String(on);
    canvas.dataset.paused=String(on||!running);
  });
  const begin=()=>{
    if(played>=end){returnStep=true;return;}
    if(played===fork)walk.clear();
    returnStep=false;
    if(stroll.active&&!stroll.porch){stroll.resume();return;}
    hint.hidden=true;
    started=true;
    running=!running;
    track?.start(played,running,way==='horse');
    previous=-1;
    canvas.focus({preventScroll:true});
  };
  const stroke=()=>{
    if(!stroll.active&&played>=29.6&&played<34.4) {
      running=false;stroking=clock;autoStop=false;
    }
  };
  hint.addEventListener('click',begin,life);
  function key(e:KeyboardEvent){
    if(notes.key(e))return;
    if(!returnStep&&passerby.key(e)){e.preventDefault();e.stopImmediatePropagation();return;}
    const step=arrows[e.code];
    if(e.key==='Escape'&&host.querySelector('.rm-sheet[data-figure]:not([hidden])')){
      e.preventDefault();e.stopImmediatePropagation();
      host.querySelector<HTMLButtonElement>('.rm-sheet .rm-sheet-head button')?.click();
      canvas.focus({preventScroll:true});
      return;
    }
    if(e.target instanceof HTMLElement && e.target.closest(step?'input,textarea,[contenteditable]':'button,input,textarea,[contenteditable]'))return;
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||reading||host.querySelector('.rm-sheet:not([hidden])'))return;
    if(e.code==='Backspace'&&played>fork){
      e.preventDefault();e.stopImmediatePropagation();
      returnStep=true;running=false;walk.clear();return;
    }
    if(step&&played===fork&&!taking&&!running){
      e.preventDefault();e.stopImmediatePropagation();
      walk.add(step);return;
    }
    if(step&&played>=stop&&played<45.5&&!stroll.porch&&!taking){
      e.preventDefault();e.stopImmediatePropagation();
      if(speaker)release();
      running=false;
      returning=false;
      stroll.start(played);
      stroll.keys.add(step);
      canvas.focus({preventScroll:true});
      return;
    }
    if(speaker&&e.code==='Space'&&played<duration)release();
    if(speaker&&e.code!=='KeyE'&&e.code!=='KeyV')return;
    if(!['Space','KeyV','KeyE','KeyR','ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.code))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(e.code==='Space')begin();
    if(e.code==='KeyV'&&!stroll.active)back=!(back??eyeView>.5);
    if(e.code==='KeyE')stroke();
    if(e.code==='KeyR'){back=undefined;returning=true;}
    if(e.code==='ArrowRight'||e.code==='ArrowLeft')az+=e.code==='ArrowRight'?-.17:.17;
    if(e.code==='ArrowDown'||e.code==='ArrowUp')el+=e.code==='ArrowDown'?-.12:.12;
  }
  window.addEventListener('keyup',e=>{walk.delete(arrows[e.code]);stroll.keys.delete(arrows[e.code]);},life);
  const reset=()=>{walk.clear();stroll.keys.clear();previous=-1;dragging=false;};
  window.addEventListener('blur',reset,life);
  canvas.addEventListener('pointerdown',e=>{
    if(notes.open)return;
    x=e.clientX;y=e.clientY;dragging=true;delta=0;canvas.setPointerCapture(e.pointerId);
  },life);
  canvas.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const dx=e.clientX-x,dy=e.clientY-y;
    delta+=Math.abs(dx)+Math.abs(dy);x=e.clientX;y=e.clientY;
    az-=dx*.004;el=T.MathUtils.clamp(el-dy*.003,-.82,.9);
  },life);
  canvas.addEventListener('pointercancel',()=>{dragging=false;},life);
  canvas.addEventListener('pointerup',e=>{
    dragging=false;
    if(notes.open||delta>6)return;
    if(!started){begin();return;}
    if(played===fork){
      const rect=canvas.getBoundingClientRect();
      const px=e.clientX-rect.left,py=e.clientY-rect.top;
      const d=(v:T.Vector2)=>Math.hypot(v.x-px,v.y-py);
      if(Math.min(d(white),d(wagon))>rect.height*.3)return;
      way=d(white)<d(wagon)?'horse':'post';
      begin();return;
    }
    if(played<fork&&select(e)){running=false;stroll.keys.clear();return;}
    if(stroll.active){stroll.resume();return;}
    const at=canvas.getBoundingClientRect();
    const u=(e.clientX-at.left)/at.width;
    if(!running&&played>=29.6&&played<34.4&&u>.51&&stroking<0){stroke();return;}
    if(played<=end&&!speaker)begin();
  },life);
  document.addEventListener('visibilitychange',reset,life);
  signal.addEventListener('abort',()=>{hint.remove();line.remove();style.remove();delete host.dataset.road;delete canvas.dataset.walk;},{once:true});
  return {
    key,notes,crossing:passerby.state,
    select(action:typeof select,leave:()=>void){select=action;release=leave;},
    sources(){
      // F-45 nests the editions under the biography. Open both levels
      // with the one source button and keep the current choice page.
      const box=host.querySelector<HTMLElement>('.rm-sheet[data-figure]');
      if(!box)return;
      box.querySelectorAll('details').forEach(d=>{d.open=true;});
      box.scrollTop=0;
    },
    get greet(){
      if(notes.open||!dialogue||speaker||reading||running||stroll.active)return '';
      return played===stop?'torzhok-driver':played===duration?'torzhok-master':'';
    },
    get speaking(){return speaker;},
    address(id:string,words=0,desk=false){
      speaker=id;
      reading=desk;
      voiceUntil=clock+Math.min(7,words*.069);
      if(id){
        running=false;
        dragging=false;
      }
    },
    speech(a:Asked,show:(view:Asked)=>void){
      const time=()=>taking?Number(canvas.dataset.clock??clock):clock;
      if(played===duration&&!isFinite(news.start))news.start=time();
      // F-45 repaints synchronously inside pick, including its report button.
      speech(host,a,show,line=>news.hear(line,time(),!!host.querySelector('.rm-talk .rm-talk-go')),played===duration);
    },
    depart(){
      if(!taking&&!running&&(played===stop||played===duration))begin();
    },
    get road(){return roadTime(played);},
    get post(){return way==='post';},
    get time(){return sectionTime(roadTime(played));},
    get clock(){return clock;},
    get dragged(){return delta>6;},
    tick(now:number){
      const lastClock=clock;
      const elapsed=previous<0?0:Math.min(1.5,Math.max(0,now-previous)/1000);
      previous=now;
      clock+=elapsed;
      if(taking){
        const at=Number(canvas.dataset.seek??params.get('at')??0);
        played=T.MathUtils.clamp(at,0,end);
        clock=Number(canvas.dataset.clock??played);
        stroking=Number(canvas.dataset.pat??30.94);
      }else if(returnStep){
        played=Math.max(fork,played-elapsed*1.46);
        if(played===fork){returnStep=false;back=undefined;returning=true;}
      }else if(played===fork&&!running&&walk.size){
        const dir=(a:string,b:string)=>Number(walk.has(a))-Number(walk.has(b));
        const dx=dir('left','right'),dz=dir('forward','back');
        const scale=Math.min(.17,elapsed)*1.44/Math.max(1,Math.hypot(dx,dz));
        entry.x=T.MathUtils.clamp(entry.x+scale*(dx*Math.cos(az)+dz*Math.sin(az)),-2.32,1.97);
        entry.z=T.MathUtils.clamp(entry.z+scale*(dz*Math.cos(az)-dx*Math.sin(az)),-4.03,-.76);
        way=entry.x<-.23?'horse':'post';
        const near=choiceOf(entry.x,entry.z);
        if(near){way=near;begin();}
      }else if(running){
        const before=played;
        played=Math.min(end,played+elapsed);
        if(autoStop&&played>=stop){autoStop=false;running=false;played=stop;}
        if(before<duration&&played>=duration){played=duration;running=false;}
        if(before<fork&&played>=fork){played=fork;running=false;back=undefined;}
        if(played===end)running=false;
        if(!dragging&&played<fork){az*=Math.exp(-2.1*elapsed);el*=Math.exp(-2.1*elapsed);}
      }
      const dt=taking?Math.min(.1,Math.max(0,clock-lastClock)):elapsed;
      focus=mixView(focus,Number(!!speaker),dt);
      paper=mixView(paper,Number(reading),dt);
      if(speaker||reading) {
        az*=Math.exp(-3*dt);
        el*=Math.exp(-3*dt);
      }
      if(stroll.active){
        stroll.go(elapsed,sight(played).look+az);
        if(stroll.porch||!stroll.active){
          running=true;
          if(!stroll.active)returning=true;
        }
      }
      const offset=stroll.place(played);
      if(offset)canvas.dataset.walk=stroll.x.toFixed(2)+','+stroll.z.toFixed(2);
      else if(canvas.dataset.walk)delete canvas.dataset.walk;
      free=mixView(free,Number(stroll.active),elapsed);
      const reaction=news.pose(clock);
      track?.update(played,running,reaction.pause,reaction.grief,reaction.call,way==='horse');
      const pat=stroking<0?0:ease(0,.8,clock-stroking)*(1-ease(2.4,3.37,clock-stroking));
      const t=roadTime(played),post=way==='post';
      passerby.paint(returnStep?0:t);
      const over=post&&t>69.68?byPost(t):sight(t).over;
      if(returning){
        az*=Math.exp(-3*elapsed);
        el*=Math.exp(-3*elapsed);
        if(Math.abs(shift-over*(1-handover))+Math.abs(az)+Math.abs(el)<.001)returning=false;
      }
      // Arrive at the driver's eye *before* the first words appear, then
      // hold the frame for as long as the rider considers an answer.
      const pass=ease(28.99,31,played)*(1-ease(31.54,34.72,played));
      const preset=over*(1-pass);
      shift=back===undefined&&!returning ? preset : mixView(shift,back===undefined?preset:Number(back),elapsed);
      const third=shift*(1-ease(45,48,sectionTime(t)))*(1-free);
      eyeView=third;
      handover=pass*(1-free)*(back===undefined?1:1-shift);
      canvas.dataset.time=played.toFixed(4);
      canvas.dataset.paused=String(!running);
      canvas.dataset.way=way;
      return {t,clock,reaction,third,pat,focus,offset,entry,post,voice:post&&t>=81.75&&t<83.76?'torzhok-driver':clock<voiceUntil?speaker:''};
    },
    aim(camera:T.PerspectiveCamera) {
      notes.camera(camera);
      const t=roadTime(played);
      if(t>65.1&&t<70){
        const lead=ease(66.1,69.99,t);
        camera.rotation.y+=(Math.PI-camera.rotation.y)*lead;
        camera.rotation.x+=(-.134-camera.rotation.x)*lead;
        camera.fov-=2*lead;camera.updateProjectionMatrix();
      }
      if(t>=70&&way==='horse'){
        const back=1-ease(70,73.47,t);
        camera.position.x+=back*(entry.x-.099);camera.position.z+=back*(entry.z+4.03);
        camera.position.y+=back*(.108*(ease(-3.43,-3.72,entry.z)+ease(-3.73,-4.01,entry.z)+ease(-4.01,-4.32,entry.z))-.216);
        camera.rotation.y+=(Math.PI-camera.rotation.y)*back;
        camera.rotation.x+=(-.134-camera.rotation.x)*back;
      }
      if(played===fork&&!taking)camera.position.y=1.612+.108*(ease(-3.43,-3.72,entry.z)+ease(-3.73,-4.01,entry.z)+ease(-4.01,-4.32,entry.z));
      const demo=taking?Number(canvas.dataset.pan??0):0;
      camera.rotation.y+=az+demo;
      camera.rotation.x=T.MathUtils.clamp(camera.rotation.x+el,-1.39,1.39);
      if(handover>.0001) {
        camera.fov-=18*handover;
        const angle=Math.atan2(camera.position.x+3.63,camera.position.z-.49);
        const w=Math.min(1,handover*3);
        camera.rotation.y+=(angle-.22-(camera.rotation.y-az))*w;
        camera.updateProjectionMatrix();
      }
      if(stroll.porch){
        const joint=ease(45.51,47.5,played);
        const angle=Math.atan2(stroll.x-.04,stroll.z+5.42);
        const yaw=camera.rotation.y;
        camera.rotation.y+=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*(1-joint);
      }
      if(t>80&&way==='post'){
        // Lean out past the edge of the hood as the viewer turns around.
        const side=az+demo>=0?1:-1;
        const lean=ease(80,82.74,t)*ease(.52,2.04,Math.acos(Math.cos(az+demo)))*(1-eyeView);
        camera.position.x+=lean*(side*.899+.374);
        camera.position.z+=.236*lean;
        camera.position.y+=.112*lean;
      }
      if(played>=duration&&focus+paper>.0001) {
        // The listener leans over the ledger. Leave the keeper's face clear
        // on the left and make room for his words in the shadows by the stove.
        const watch=ease(0,1.51,clock-news.book)-ease(3.97,5.34,clock-news.book);
        camera.rotation.y-=(.112-.107*watch)*focus+.11*paper;
        camera.rotation.x+=.021*focus-.52*paper+.085*focus*news.pose(clock).rise;
        camera.position.x+=.047*focus-.39*paper;
        camera.position.y+=.31*paper;
        camera.fov+=1.4*focus+9*paper;
        camera.updateProjectionMatrix();
      }
      const shot=taking?canvas.dataset.shot:'';
      if(shot==='master'||shot==='driver'){
        const keeper=shot==='master', a=keeper?-.455:.554;
        const target=new T.Vector3(keeper?-1.42:-4.91,keeper?1.64:1.47,keeper?-.93:-.76);
        camera.position.copy(target).add(new T.Vector3(2*Math.sin(a),.34,2*Math.cos(a)));
        camera.lookAt(target);
        camera.fov=32;camera.updateProjectionMatrix();
      }else if(shot==='face'){
        camera.position.set(-1.243,1.675,-7.56);
        camera.lookAt(-2.29,1.55,-7.48);
        camera.fov=32;camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      const project=(v:T.Vector2,x:number,z:number)=>{
        mark.set(x,1.32,z).project(camera);
        v.set((.5+.5*mark.x)*canvas.clientWidth,(.5-.5*mark.y)*canvas.clientHeight);
      };
      const picking=played===fork&&!taking;
      if(picking){project(wagon,1.26,.64);project(white,-1.39,.26);}
      const call=way==='post'&&t>81.41&&t<84.18;
      const label=t>70.11&&t<73.51;
      line.hidden=!call&&!picking&&!label;
      if(!line.hidden){
        const anchor=way==='post'?wagon:white;
        line.style.left=label&&canvas.clientWidth>=1120?'27%':picking?T.MathUtils.clamp(anchor.x,canvas.clientWidth*.29,canvas.clientWidth*.71)+'px':'50%';
        line.style.top=picking?T.MathUtils.clamp(anchor.y+canvas.clientHeight*.24,canvas.clientHeight*.61,canvas.clientHeight*.84)+'px':'85%';
        const msg=call?'Готовы, ваше благородие?<br><small>Ямщик · реконструкция</small>':
          picking?'Подойдите к кибитке или к коню<br><small>WASD или щелчок · вернуться — Backspace</small>':
          way==='post'?'В кибитку — пара · реконструкция<br><small>«Почтовый дорожник», с. 440–441</small>':
          'Верхом · реконструкция';
        if(line.innerHTML!==msg)line.innerHTML=msg;
      }
      canvas.dataset.pose=String(++page);
    }
  };
}
function mixView(a:number,b:number,elapsed:number){ return a+(b-a)*(1-Math.exp(-3*elapsed)); }
