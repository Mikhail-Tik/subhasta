import recording from './tract.mp3?url&no-inline';
import { end,sectionTime } from './route';

// The film and the live route share one clock. The two tails start at
// 96 and 108. The second includes enough time to turn a leaf and write.
export function sound(signal:AbortSignal) {
  const audio=new Audio(),gesture=new Audio();
  gesture.preload='auto';
  audio.preload='auto';
  let region=-1,active=false,local='';
  const play=()=>{if(!signal.aborted&&!document.hidden&&audio.src&&active)void audio.play().catch(()=>{});};
  // A static site may not answer HTTP Range requests. Give the player a
  // seekable file in that case too, including the two ambience loops.
  void fetch(recording,{signal}).then(res=>{
    if(!res.ok)throw Error(String(res.status));
    return res.blob();
  }).then(blob=>{
    if(signal.aborted)return;
    local=URL.createObjectURL(blob);
    gesture.src=audio.src=local;
    play();
  }).catch(()=>{if(!signal.aborted){gesture.src=audio.src=recording;play();}});
  function sync(t:number,walking:boolean,quiet=0){
    if(!audio.src)return;
    audio.volume=1-.799*quiet;
    const next=walking&&t<end?0:sectionTime(t)<51.5?end:end+12;
    if(region!==next){
      region=next;
      audio.currentTime=region||t;
    }else if(!region&&Math.abs(audio.currentTime-t)>.083&&!audio.seeking)audio.currentTime=t;
    if(active&&audio.paused)play();
  }
  // The customer can think for any length of time. Stop writing on the
  // actual answer. The rustle is independent of the yard's moment of quiet.
  let effect=0;
  const action=(wound:number,call:number)=>{
    if(!active||!gesture.src)return;
    const cue=call>=-1.86?136:wound>=0?132:0;
    if(cue===136&&region===108&&audio.currentTime<121&&!audio.seeking)audio.currentTime=121;
    const age=cue===136?call+1.86:wound;
    if(cue&&cue!==effect&&age<1.6){
      effect=cue;
      gesture.currentTime=cue+Math.max(0,age);
      if(!document.hidden)void gesture.play().catch(()=>{});
    }
    if(effect===132&&gesture.currentTime>=135.94)gesture.pause();
  };
  audio.addEventListener('timeupdate',()=>{
    if(region>0&&audio.currentTime>=(region===end?end+11.985:end+35.985))audio.currentTime=region;
  },{signal});
  audio.addEventListener('ended',()=>{if(region>0){audio.currentTime=region;play();}},{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();gesture.pause();}else play();},{signal});
  signal.addEventListener('abort',()=>{gesture.pause();gesture.removeAttribute('src');gesture.load();audio.pause();audio.removeAttribute('src');audio.load();if(local)URL.revokeObjectURL(local);},{once:true});
  return {
    start(t:number,walking:boolean){active=true;sync(t,walking);},
    update(t:number,walking:boolean,quiet:number,wound:number,call:number){if(active){sync(t,walking,quiet);action(wound,call);}},
  };
}
