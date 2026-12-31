import takeUrl from './touch.mp3?url&no-inline';
import { cuts, type Touch } from './cuts';
import { linking, writing } from './playScore';
import { GRAMS } from './hours';
import type { Moment } from './lesson';

type Played = [number,Touch,number,number];
declare global { interface Window { __menSounds?: Played[] } }

/** Crossings in specimen time. On rewind a new gesture starts with a clean track. */
export function hear(root:HTMLElement, signal:AbortSignal) {
  const record = new URLSearchParams(location.search).has('capture');
  let buffer:AudioBuffer|undefined, ac:AudioContext|undefined, out:GainNode|undefined;
  let silent=false, paused=false, previous:Moment|undefined, at=0;
  const active = new Set<AudioBufferSourceNode>();
  let data:ArrayBuffer|undefined;
  const samples=fetch(takeUrl, {signal}).then(async r=>{
    if(r.ok)data=await r.arrayBuffer();
  }).catch(()=>{ /* Without sound the experiment remains usable. */ });
  if(record)window.__menSounds=[];
  const rest=()=>{for(const node of active)node.stop();active.clear()};
  function sync() {
    if(!ac||signal.aborted)return;
    if(paused||silent||document.hidden)void ac.suspend().catch(()=>{});
    else void ac.resume().catch(()=>{});
  }
  function unlock(){
    if(signal.aborted||silent||!window.AudioContext)return;
    if(ac){if(ac.state!=='running')sync();return}
    try{
      const context=ac=new AudioContext();
      const limit=context.createDynamicsCompressor();
      limit.threshold.value=-10;limit.knee.value=4;limit.ratio.value=18;limit.attack.value=.002;
      out=context.createGain();out.gain.value=.71;
      out.connect(limit).connect(context.destination);
      sync();
      void samples.then(async()=>{
        if(!data||signal.aborted)return;
        buffer=await context.decodeAudioData(data);
        data=undefined;
        if(!signal.aborted&&!paused&&!silent)play('cloth',.25);
      }).catch(()=>{});
    }catch{ /* Some embedded browsers deny the audio context. */ }
  }
  root.addEventListener('pointerdown',unlock,{signal,capture:true});
  root.addEventListener('pointermove',unlock,{signal,passive:true});
  addEventListener('keydown',unlock,{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  function play(key:Touch,gain=.4,rate=1){
    if(paused||silent||document.hidden||signal.aborted)return;
    if(record)window.__menSounds?.push([at,key,gain,rate]);
    if(!buffer||!ac||!out||ac.state!=='running'||active.size>=9)return;
    const source=ac.createBufferSource(), envelope=ac.createGain();
    source.buffer=buffer; source.playbackRate.value=rate;envelope.gain.value=gain;
    source.connect(envelope).connect(out);
    active.add(source);
    source.onended=()=>{active.delete(source);source.disconnect();envelope.disconnect()};
    const [from,length]=cuts[key];
    source.start(0,from,length);
  }
  function step(s:Moment){
    const p=previous;previous=s;at=s.clock;
    if(!p||paused||s.phase==='desk')return;
    const first=p.phase!==s.phase||s.index!==p.index;
    const during=(a:number)=>(first?-1:p.age)<a&&s.age>=a;
    if(s.phase==='prelude'){
      if(during(2.44))play('card',.66);
      if(during(3.54))play('slip',.5);
      if(during(5))play('breath',.22);
      return;
    }
    const {sign:g,phase,clock}=s;
    const turn=g==='Na'&&(phase==='place'||phase==='pair'&&s.age<2.13);
    if(!turn){
      if(Math.floor(clock/8.95)!==Math.floor(p.clock/8.95))play('dream',.069,.96);
      if(Math.floor((clock+4)/8)!==Math.floor((p.clock+4)/8))play('lamp',.093,.91);
      if(Math.floor((clock+3)/6)!==Math.floor((p.clock+3)/6))play('breath',.095,.89);
    }
    const hits=(t:number)=>(p.index===s.index?p.sample??-5:-5)<t&&(s.sample??-5)>=t;
    if(first&&phase==='land')play('cloth',.5);
    if(phase==='land'&&during(.57))play('land',.24,1.25);
    if(hits(0)){
      const m=GRAMS[g];
      if(m)play('land',.23+.55*m/38,1.26-.59*m/38);
      if(g==='Al'||g==='Mg')play('tap',.37,g==='Al'?.82:1);
      if(!m)play('ring',.115,.7);
    }
    if(g==='Li'||g==='Na'){
      if(hits(1.05))play('tap',.25,1.48);
      if(hits(1.45)){
        play('drip',.82);play('water',g==='Li'?.34:.5,g==='Li'?.9:1.16);play('air',g==='Li'?.21:.4);
      }
    }
    if(g==='Be'&&hits(.45)||g==='Mg'&&hits(.36)||g==='O'&&hits(.79))play('spark',.65);
    if(g==='Mg'&&hits(.35)||g==='O'&&hits(.79)||g==='S'&&hits(1)||g==='C'&&hits(.72))play('flame',.33);
    if(g==='N'&&hits(.6))play('cloth',.22,1.3);
    if(first&&phase==='show'&&g==='Cl')play('cloth',.28,.85);
    if(first&&phase==='show'&&g==='P')play('tap',.17,.72);
    if(first&&phase==='show'&&g==='Si')play('slip',.26,1.07);
    if(first&&phase==='show'&&g==='F')play('ring',.17,.94);
    if(phase==='show'||phase==='pair'){
      const start=phase==='pair'?linking(s.index):writing(s.index);
      if(during(start))play('line',.47,.68);
      if(during(start+.32))play('pen',.39,.72);
      if(during(start+.58))play('line',.32,.79);
    }
    if((s.error??-1)>=0&&p.error!==s.error)play('slip',.32);
  }
  return {step, play,
    mute(value:boolean){silent=value;if(value)rest();else unlock();sync()},
    pause(value:boolean){paused=value;sync()},
    clear(){rest();previous=undefined},
    dispose(){rest();void ac?.close();if(record)delete window.__menSounds}
  };
}
