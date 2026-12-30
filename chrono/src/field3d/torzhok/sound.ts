import recording from './tract.mp3?url&no-inline';
import encounter from './vstrecha.mp3?url&no-inline';
import post from './post.mp3?url&no-inline';
import { fork } from './postroad';
import { end,sectionTime } from './route';

// The film and the live route share one clock. The two tails start at
// 96 and 108. The second includes enough time to turn a leaf and write.
export function sound(signal:AbortSignal) {
  const audio=new Audio(),gesture=new Audio(),out=new Audio();
  const street=new Audio();
  let third='',offset=-1;
  street.preload='auto';
  out.preload='auto';
  gesture.preload='auto';
  audio.preload='auto';
  let region=-1,active=false,local='',second='',onRoad=false,wind=false;
  let frozen=false,resumeGesture=false;
  const pass=()=>{
    if(offset<0||frozen||document.hidden||signal.aborted||!active){
      if(!street.paused)street.pause();
      return;
    }
    if(!street.src)return;
    if(!street.seeking&&Math.abs(street.currentTime-offset)>.083)street.currentTime=offset;
    if(street.paused&&!street.ended)void street.play().catch(()=>{});
  };
  const play=()=>{
    pass();
    const track=onRoad?out:audio;
    if(!frozen&&!signal.aborted&&!document.hidden&&track.src&&active)void track.play().catch(()=>{});
  };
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
  void fetch(post,{signal}).then(res=>{
    if(!res.ok)throw Error(String(res.status));
    return res.blob();
  }).then(blob=>{
    if(signal.aborted)return;
    out.src=second=URL.createObjectURL(blob);
    if(onRoad)play();
  }).catch(()=>{if(!signal.aborted){out.src=post;if(onRoad)play();}});
  void fetch(encounter,{signal}).then(res=>{
    if(!res.ok)throw Error(String(res.status));
    return res.blob();
  }).then(blob=>{
    if(signal.aborted)return;
    street.src=third=URL.createObjectURL(blob);
    pass();
  }).catch(()=>{if(!signal.aborted){street.src=encounter;pass();}});
  // 0..53 by post, 53..106 mounted, 106..113 wind while looking back.
  // The first nine seconds on both tracks are identical (hall and porch).
  function sync(t:number,walking:boolean,horse:boolean,quiet=0){
    // Same by both routes. Hold the tracks while looking around.
    offset=walking&&t>=103&&t<117?t-103:-1;
    pass();
    const road=walking?t>=64:t>=89;
    if(onRoad!==road){
      (onRoad?out:audio).pause();
      region=-1;
      onRoad=road;
    }
    if(onRoad){
      if(!out.src)return;
      const seek=walking?t-64+(horse&&t>fork?53:0):106;
      if(!out.seeking&&(walking?Math.abs(out.currentTime-seek)>.083:!wind||out.ended))out.currentTime=seek;
      wind=!walking;
      if(out.paused)play();
      return;
    }
    wind=false;
    if(!audio.src)return;
    audio.volume=1-.799*quiet;
    const next=walking&&t<end?0:(sectionTime(t)<51.5||t>=71)?end:end+12;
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();out.pause();gesture.pause();street.pause();}else play();},{signal});
  signal.addEventListener('abort',()=>{
    street.pause();street.removeAttribute('src');street.load();
    if(third)URL.revokeObjectURL(third);
    out.pause();out.removeAttribute('src');out.load();
    if(second)URL.revokeObjectURL(second);
    gesture.pause();gesture.removeAttribute('src');gesture.load();audio.pause();audio.removeAttribute('src');audio.load();if(local)URL.revokeObjectURL(local);},{once:true});
  return {
    freeze(on:boolean){
      if(frozen===on)return;
      frozen=on;
      if(on){
        resumeGesture=!gesture.paused;
        audio.pause();out.pause();gesture.pause();street.pause();
      }else{
        play();
        if(resumeGesture&&active&&!document.hidden)void gesture.play().catch(()=>{});
        resumeGesture=false;
      }
    },
    start(t:number,walking:boolean,horse:boolean){active=true;sync(t,walking,horse);},
    update(t:number,walking:boolean,quiet:number,wound:number,call:number,horse:boolean){if(active){sync(t,walking,horse,quiet);action(wound,call);}},
  };
}
