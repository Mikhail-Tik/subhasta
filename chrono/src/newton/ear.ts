import wind from './wind.mp3';
import sleeve from './sleeve.mp3';
import thud from './thud.mp3';
import pass from './pass.mp3';

// Only microphone recordings from V-10. See istochniki.md for offsets and substitutions.
export function ear(){
  const audio = {wind:new Audio(wind), sleeve:new Audio(sleeve),thud:new Audio(thud),pass:new Audio(pass)};
  audio.wind.loop=true;
  let on=false;
  function enable(v:boolean){
    on=v;
    if(v)void audio.wind.play().catch(()=>{on=false;});
    else for(const a of Object.values(audio))a.pause();
  }
  function hit(what:'sleeve'|'thud'|'pass'){
    if(!on)return;
    const a=audio[what];a.currentTime=0;void a.play().catch(()=>{});
  }
  return {enable,hit,update:(volume:number)=>{audio.wind.volume=volume;}};
}
