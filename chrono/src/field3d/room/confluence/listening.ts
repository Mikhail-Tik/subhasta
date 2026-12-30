import type { BankMedia } from './media';
import { smooth } from '../wind';
import { between, firstDip, immersion, ownBreath } from './rite';
import { landingPoints } from './shoal';
import { cuts } from './cuts';
import type { Ending } from './walk';

// Both the live mix and the frame recorder pass through this same bus.
// Leave headroom for inter-sample peaks when several people surface.
export function bankBus(ctx:BaseAudioContext){
  const bus=ctx.createWaveShaper();
  bus.curve=Float32Array.from({length:16385},(_,i)=>.548*Math.tanh((i/8192-1)*1.948/.548));
  bus.connect(ctx.destination);
  return bus;
}

// CC0 voices, birds, public-domain shore recordings and the Eden. Only
// the short actions need random access. Decode them once on user input.
export function listening(media:BankMedia){
  const stream=new Audio(media['valley.mp3']);
  const hum=new Audio(media['hum.mp3']);
  const water=new Audio(media['riverbank.mp3']);
  const bank=new Audio(media['lapped.mp3']);
  const layers=[stream,hum,water,bank];
  for(const a of layers){a.loop=true;a.volume=0;}
  let active=false,closed=false,ctx:AudioContext|undefined,bus:WaveShaperNode|undefined;
  let fx:AudioBuffer|undefined,beat=-1,last=-1,touch=-1;
  const cancel=new AbortController();
  function enable(on:boolean) {
    active=on;
    if(on && typeof AudioContext!=='undefined'){
      if(!ctx){
        ctx=new AudioContext({latencyHint:'interactive'});
        bus=bankBus(ctx);
        for(const a of layers)ctx.createMediaElementSource(a).connect(bus);
        const audio=ctx;
        void fetch(media['shore.mp3'],{signal:cancel.signal}).then(r=>r.arrayBuffer())
          .then(data=>audio.decodeAudioData(data)).then(buffer=>{if(!closed)fx=buffer;})
          .catch(err=>{if(!closed)console.warn('Запись берега',err);});
      }
      void ctx.resume();
    }
    for(const a of layers){
      if(on)void a.play().catch(()=>{if(!closed && active)active=false;});
      else a.pause();
    }
    if(!on) void ctx?.suspend();
  }
  function play(key:string,level:number,at:number,time:number){
    if(!ctx || !active || !bus || !fx)return;
    const [offset,length]=cuts[key]!;
    const action=key.startsWith('linen')||key.startsWith('rub');
    level*=action?.594:key==='fire'?.75:key==='gasp'?.48:key==='air5'?.39:key.startsWith('air')?.73:1;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=fx;gain.gain.value=level;
    // Keep the precise cue with the node, not on the shared recording.
    Object.assign(source,{shore:{key,level,at,time,offset,length,master:bankBus}});
    source.connect(gain).connect(bus);
    source.start(ctx.currentTime,offset,length);
  }
  const immersions=Object.entries(firstDip);
  function sounds(time:number,enter:boolean){
    function cue(at:number,name:string,gain:number){
      if(last<at && time>=at && time-at<.28)play(name,gain,at,time);
    }
    const hold=between(time,ownBreath+2.09,ownBreath+2.44,ownBreath+2.83,ownBreath+3.91);
    const sub=enter?Math.max(smooth(.18,.77,immersion(time)),hold*.91):0;
    let i=0;
    for(const [id,at] of immersions){
      if(time>=at && time<at+11.4){
        const level=(id==='little-son'&&!enter?.577:id==='grandfather'||id==='father'?.424:.192)*(1-sub*.97);
        const j=Math.floor((time-at)/4),t=at+4*j;
        cue(t+.39,'lake'+((i+3*j)%5),level);
        cue(t+2.36,'step'+((i*7+j*5)%12),level*.95);
      }
      i++;
    }
    cue(51.18,'air4',enter?.68:.283);
    cue(52.17,'rub1',enter?.294:.113);
    if(enter){
      for(let j=0;j<3;j++){
        const t=ownBreath+4*j;
        cue(t-.74,'air'+j,.685);
        cue(t+.39,'dive'+j,.677);
        cue(t+.54,'below'+j,.837);
        cue(t+2.36,'lake'+(4-j),.867);
        cue(t+2.73,j===0?'gasp':j===1?'air3':'air5',.824);
        if(j===0)cue(t+3.16,'pant1',.44);
      }
      cue(63.26,'linen4',.657);cue(65.57,'linen5',.677);
    }else{
      cue(1.17,'linen1',.57);cue(5.76,'linen2',.43);
      cue(43.31,'air1',.359);cue(45.17,'gasp',.434);
      let n=0;
      if(time>=48 && time<63)for(const step of landingPoints()){
        const dry=step.y>-.08;
        cue(step.at,dry?'grit'+(n%5):'step'+(n*7%12),dry?.32:.16+.012*n);
        n++;
      }
      cue(51.01,'rub3',.231);
      cue(54.84,'linen3',.341);
      cue(55.42,'pant2',.231);cue(56.12,'pant1',.294);
      cue(57.23,'pant0',.288);cue(58.08,'air2',.352);
      cue(59.53,'linen0',.529);cue(60.4,'pant3',.347);
      cue(61.39,'linen4',.657);cue(62.87,'linen2',.53);
      cue(63.46,'rub1',.537);cue(63.94,'rub4',.449);
      cue(64.21,'air3',.516);cue(64.54,'rub2',.494);
      cue(65.13,'rub0',.451);cue(65.77,'linen3',.451);
      cue(66.22,'air1',.238);cue(67.01,'grit3',.22);cue(67.61,'grit1',.28);
      cue(68.31,'air2',.182);
    }
    cue(enter?66.92:68.67,'fire',.627);
    cue(67.7,'rub2',.324);
    last=time;
    return sub;
  }
  let paced=0,crackle=-99;
  return {enable, get on(){return active;},
    update(t:number,step:number,end:Ending|undefined,near:boolean,elapsed:number,clock:number,walking:number,choice=false,shore?:{x:number;z:number;distance:number}){
      const river=end==='river';
      if(!end)last=-1;
      if(choice && touch<.91 && elapsed>=.91)play('lake0',.465,.91,elapsed);
      touch=choice?elapsed:-1;
      const sub=end?sounds(elapsed,river):0;
      const {sin,cos}=Math,quiet=shore?.52:end?1-smooth(58,69,elapsed):1;
      if(shore){
        const foot=Math.floor(shore.distance/.6+.16);
        if(foot>paced)play('sand'+(foot*3%7),.264,clock,clock);
        paced=foot;
        const heat=1-smooth(1.1,3.06,Math.hypot(shore.x+2.08,shore.z-7.35));
        if(heat>.15 && clock-crackle>12.1){
          play('fire',.34+.23*heat,clock,clock);crackle=clock;
        }
      }else paced=0;
      const voices=quiet*(1-.979*sub);
      const crowd=.33+.12*sin(clock*.297)+.081*cos(clock*.884+1.27);
      const song=smooth(.04,.74,sin(.161*clock)+.36*cos(.59*clock-.73));
      stream.volume=(.19+.37*smooth(11.9,14.8,t)+.35*smooth(17,156,t))*voices*crowd;
      hum.volume=voices*(near?.059:.127)*song*(.26+.74*smooth(12.28,15,t));
      water.volume=(.051+.114*smooth(109,155,t)+.04*sin(.369*clock))*(1-.995*sub)
        *(.62+.38*quiet)*(1-.38*(end?between(elapsed,65,68,70,74):0));
      bank.volume=(.11+.524*smooth(11,156,t)+.061*sin(.297*clock))*(1-.988*sub)
        *(.69+.31*quiet)*(1-.48*(end?between(elapsed,65,68,70,74):0));
      if(step!==beat){
        beat=step;
        if(river&&walking>.18 && elapsed<63)play('step'+(step*5%12),.356,step/1.31,elapsed);
        else if(!shore && !end && !choice && step>0)play('sand'+(step*3%7),.13,t,t);
      }
    },
    breath(time:number){play('breath',.445,1,time);},
    dispose(){closed=true;cancel.abort();enable(false);fx=undefined;for(const a of layers)a.removeAttribute('src');void ctx?.close();}
  };
}
