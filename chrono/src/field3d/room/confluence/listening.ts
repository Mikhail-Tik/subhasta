import type { BankMedia } from './media';
import { smooth, rng } from '../wind';
import { between, firstDip, immersion, ownBreath } from './rite';
import type { Ending } from './walk';

// Original, wordless atmospheres. Each has a different length. The long
// river recording extends beyond the last shot. Start only on user input.
export function listening(media:BankMedia){
  const stream=new Audio(media['valley.mp3']);
  const hum=new Audio(media['hum.mp3']);
  const water=new Audio(media['riverbank.mp3']);
  const layers=[stream,hum,water];
  for(const a of layers){a.loop=true;a.volume=0;}
  let active=false,ctx:AudioContext|undefined, beat=-1,last=-1;
  const rand=rng(6496);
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
  // Keep the envelope on the individual buffer so a slow, frame-by-frame
  // take can reproduce the very same sound in an OfflineAudioContext.
  function air(span:number,hz:number,level:number,attack:number,grain=0){
    if(!ctx || !active)return;
    const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*span),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    let env=.5;
    for(let i=0;i<samples.length;i++){
      if(i%530===0)env=.08+.92*rand();
      samples[i]=(rand()*2-1)*(1-grain*(1-env));
    }
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(), gain=ctx.createGain();
    const t=ctx.currentTime;
    source.buffer=buffer;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.8;
    Object.assign(buffer,{shore:[hz,level,attack]});
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+span);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
  }
  function wash(volume:number){
    air(.59+.39*rand(),590+290*rand(),volume,.064+.067*rand(),.66);
    air(.26+.26*rand(),1980+850*rand(),.43*volume,.042,.87);
  }
  function sounds(time:number,enter:boolean){
    const hit=(when:number)=>last<when && time>=when;
    const hold=between(time,ownBreath+2.09,ownBreath+2.44,ownBreath+2.83,ownBreath+3.91);
    const sub=enter?Math.max(smooth(.18,.77,immersion(time)),hold*.91):0;
    for(const [id,at] of Object.entries(firstDip)){
      for(let j=0;j<3;j++){
        const t=at+j*4;
        if(hit(t+.51)||hit(t+2.56))wash((id==='little-son'&&!enter?.189:id==='grandfather'||id==='father'?.128:.066)*(1-sub*.97));
      }
    }
    if(enter){
      for(let j=0;j<3;j++){
        const t=ownBreath+4*j;
        if(hit(t-.74))air(.87,744+78*rand(),.29,.256,.22);
        if(hit(t+.28))wash(.23);
        if(hit(t+.56)){
          air(1.92,147+31*rand(),.68,.228,.28);
          air(1.31,254,.167,.18,.78);
        }
        if(hit(t+2.41))wash(.298);
        if(hit(t+2.73))air(j===0?.39:1.24,814-62*j,.351,.152,.18);
        if(j===0 && hit(t+3.16))air(.51,691,.264,.094,.27);
      }
    }
    if(!enter){
      if(hit(43.31))air(.76,438,.109,.1,.24);
      if(hit(45.17))air(.84,812,.177,.11,.21);
      for(let step=0;step<17;step++)if(hit(49.94+step*.53))wash(.043+.005*step);
    }
    if((!enter && (hit(1.17)||hit(5.76)||hit(60.11)||hit(62.72)))||hit(64.48)||hit(67.7)){
      air(.81,1698,.138,.12,.46);air(1.18,526,.15,.19,.24);
    }
    if(hit(68.3)||hit(68.92)||hit(69.23)||hit(70.13)||hit(71.22))air(.18,1800+1400*rand(),.062,.003,.82);
    last=time;
    return sub;
  }
  return {enable, get on(){return active;},
    update(t:number,step:number,end:Ending|undefined,near:boolean,elapsed:number,clock:number,walking:number){
      const river=end==='river';
      if(!end)last=-1;
      const sub=end?sounds(elapsed,river):0;
      const {sin,cos}=Math,quiet=end?1-smooth(58,69,elapsed):1;
      // The hum is heard in fragments, the bird and water bed continues in
      // the gaps. Almost all high frequencies disappear below the surface.
      const voices=quiet*(1-.979*sub);
      const crowd=.33+.12*sin(clock*.297)+.081*cos(clock*.884+1.27);
      const song=smooth(.04,.74,sin(.161*clock)+.36*cos(.59*clock-.73));
      stream.volume=(.19+.37*smooth(11.9,14.8,t)+.35*smooth(17,156,t))*voices*crowd;
      hum.volume=voices*(near?.059:.127)*song*(.26+.74*smooth(12.28,15,t));
      water.volume=(.108+.34*smooth(109,155,t)+.086*sin(.369*clock))*(1-.995*sub)
        *(.62+.38*quiet)*(1-.38*(end?between(elapsed,65,68,70,74):0));
      if(step!==beat){
        beat=step;
        if(river&&walking>.18)wash(.11+.071*rand());
        else if(!end&&step>0)air(.23+.08*rand(),322+150*rand(),.076,.019,.21);
      }
    },
    breath(){air(1.48,621,.226,.24,.22);},
    splash(){wash(.19);},
    dispose(){enable(false);for(const a of layers)a.removeAttribute('src');void ctx?.close();}
  };
}
