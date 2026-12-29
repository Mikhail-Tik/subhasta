import recording from './evening.mp3?url&no-inline';
import { end,sectionTime } from './route';

// The film and the live route share one clock. The two tails start at
// 96 and 108. The second includes enough time to turn a leaf and write.
export function sound(signal:AbortSignal) {
  const audio=new Audio();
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
    audio.src=local;
    play();
  }).catch(()=>{if(!signal.aborted){audio.src=recording;play();}});
  function sync(t:number,walking:boolean,quiet=0){
    if(!audio.src)return;
    audio.volume=1-.799*quiet;
    const next=walking&&t<end?0:sectionTime(t)<51.5?end:end+12;
    if(region!==next){
      region=next;
      audio.currentTime=region||t;
    }else if(!region&&Math.abs(audio.currentTime-t)>.48&&!audio.seeking)audio.currentTime=t;
    if(active&&audio.paused)play();
  }
  audio.addEventListener('timeupdate',()=>{
    if(region>0&&audio.currentTime>=(region===end?end+11.985:end+35.985))audio.currentTime=region;
  },{signal});
  audio.addEventListener('ended',()=>{if(region>0){audio.currentTime=region;play();}},{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else play();},{signal});
  signal.addEventListener('abort',()=>{audio.pause();audio.removeAttribute('src');audio.load();if(local)URL.revokeObjectURL(local);},{once:true});
  return {
    start(t:number,walking:boolean){active=true;sync(t,walking);},
    update(t:number,walking:boolean,quiet:number){if(active)sync(t,walking,quiet);},
  };
}
