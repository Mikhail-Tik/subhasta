import recording from './yard.mp3?url&no-inline';
import { duration } from './route';

// The film and the live route use the same natural-time take. The two
// 12-second tails are continuous ambience for a stop, outside and inside.
export function sound(signal:AbortSignal) {
  const audio=new Audio(recording);
  audio.preload='auto';
  let region=-1,active=false;
  const play=()=>{if(!signal.aborted&&!document.hidden&&active)void audio.play().catch(()=>{});};
  function sync(t:number,walking:boolean){
    const next=walking&&t<duration ? 0 : t<51.5 ? duration : duration+12;
    if(region!==next){
      region=next;
      audio.currentTime=region||t;
    }else if(!region&&Math.abs(audio.currentTime-t)>.48&&!audio.seeking)audio.currentTime=t;
    if(active&&audio.paused)play();
  }
  audio.addEventListener('timeupdate',()=>{
    if(region>0&&audio.currentTime>=region+11.925)audio.currentTime=region;
  },{signal});
  audio.addEventListener('ended',()=>{if(region>0){audio.currentTime=region;play();}},{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else play();},{signal});
  signal.addEventListener('abort',()=>{audio.pause();audio.removeAttribute('src');audio.load();},{once:true});
  return {
    start(t:number,walking:boolean){active=true;sync(t,walking);},
    update(t:number,walking:boolean){if(active)sync(t,walking);},
  };
}
