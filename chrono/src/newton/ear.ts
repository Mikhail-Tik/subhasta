import wind from './wind.mp3?no-inline';
import sleeve from './sleeve.mp3?no-inline';
import thud from './thud.mp3?no-inline';
import pass from './pass.mp3?no-inline';

// Only microphone recordings from V-10. See istochniki.md for offsets and substitutions.
export function ear(){
  const files={wind,sleeve,thud,pass};
  const audio={wind:new Audio(),sleeve:new Audio(),thud:new Audio(),pass:new Audio()};
  audio.wind.loop=true;
  let on=false;
  function enable(v:boolean){
    on=v;
    // SOUND §8. Request the four local clips only on the first press of the speaker.
    if(v&&!audio.wind.hasAttribute('src')){
      for(const key of Object.keys(files) as (keyof typeof files)[]){
        audio[key].preload='auto';
        audio[key].src=files[key];
      }
    }
    if(v)void audio.wind.play().catch(()=>{on=false;});
    else for(const a of Object.values(audio))a.pause();
  }
  function hit(what:'sleeve'|'thud'|'pass'){
    if(!on)return;
    const a=audio[what];a.currentTime=0;void a.play().catch(()=>{});
  }
  return {enable,hit,update:(volume:number)=>{audio.wind.volume=volume;}};
}
