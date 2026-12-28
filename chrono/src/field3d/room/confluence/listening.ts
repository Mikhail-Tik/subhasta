import { smooth } from '../wind';

// Both loops are original sound reconstructions, not recordings of a rite.
// Create the players only on entering from a user gesture.
export function listening(){
  const stream=new Audio(new URL('./valley.mp3?no-inline',import.meta.url).href);
  const hum=new Audio(new URL('./hum.mp3?no-inline',import.meta.url).href);
  const layers=[stream,hum];
  for(const a of layers){a.loop=true;a.volume=0;}
  let active=false,ctx:AudioContext|undefined, beat=-1;
  function enable(on:boolean) {
    active=on;
    for(const a of layers) {
      if(on) void a.play().catch(()=>{active=false;});
      else a.pause();
    }
    if(on && typeof AudioContext!=='undefined'){
      ctx??=new AudioContext();
      void ctx.resume();
    }
    if(!on) void ctx?.suspend();
  }
  // Filtered noise with a longer exhalation than inhalation. A smaller,
  // brighter transient answers the same footfall that starts a new wave.
  function air(span:number,hz:number,level:number,attack:number){
    if(!ctx || !active)return;
    const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*span),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(), gain=ctx.createGain();
    const t=ctx.currentTime;
    source.buffer=buffer;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.8;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+span);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
  }
  return {enable, get on(){return active;},
    update(t:number,step:number,river:boolean,near:boolean){
      stream.volume=.16+.18*smooth(11.9,14.8,t)+.45*smooth(17,156,t);
      hum.volume=(.36+.18*smooth(12.28,15,t)+.14*smooth(23,131,t))*(near?.61:1);
      if(step!==beat){
        beat=step;
        if(river)air(.79,950,.39,.14);
        else if(step>0)air(.24,357,.11,.019);
      }
    },
    breath(){air(1.48,621,.38,.24);},
    splash(){air(.54,1230,.22,.08);},
    dispose(){enable(false);for(const a of layers)a.removeAttribute('src');void ctx?.close();}
  };
}
