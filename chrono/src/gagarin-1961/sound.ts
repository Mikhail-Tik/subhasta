import { lineAt, load } from './time';
import { randomSequence } from './workshop';

// Procedural foley only. Band-limited noise and shell resonances, no speech,
// music, borrowed recordings, network requests or speech synthesis.
export function engine(ac:BaseAudioContext=new AudioContext(), offline=false){
  let clock=0;
  const now=()=>offline?clock:ac.currentTime;
  const output=ac.createGain();
  output.gain.value=0;output.connect(ac.destination);
  const data=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
  const a=data.getChannelData(0), rand=randomSequence(787);
  for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
  const noise=ac.createBufferSource();noise.buffer=data;noise.loop=true;noise.start();
  function band(hz:number,q:number){
    const filter=ac.createBiquadFilter(), level=ac.createGain();
    filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
    level.gain.value=0;
    noise.connect(filter).connect(level).connect(output);
    return (v:number,tau=.04)=>level.gain.setTargetAtTime(v,now(),tau);
  }
  const air=band(460,.73),hiss=band(3100,2), bass=band(55,1.8), hull=band(113,5), radio=band(1810,1.05);
  let before=-1;
  function knock(hz=162){
    const f=ac.createBiquadFilter(), g=ac.createGain(), t=now();
    f.type='bandpass';f.frequency.value=hz;f.Q.value=3;
    const impact=ac.createBufferSource();impact.buffer=data;
    impact.connect(f).connect(g).connect(output);
    g.gain.setValueAtTime(.97,t);g.gain.exponentialRampToValueAtTime(.0001,t+.49);
    impact.start(t);impact.stop(t+.51);
  }
  return {
    knock,
    start:()=>ac instanceof AudioContext?ac.resume():undefined,
    update(t:number,active:boolean){
      clock=t;
      output.gain.setTargetAtTime(active?.58:0,now(),.018);
      if(!active){before=t;return;}
      // Remote observer at an assumed 430 metres. Sound travels at
      // about 338 m/s at +10 °C. At 100 s we are back in the cabin.
      const remote=t>=94&&t<100;
      const pad=t<60, wind=t>=206, thrust=remote?load(t-430/338):load(t), r=lineAt(t);
      const walking=t<10||t>=24&&t<42;
      if(before>=0 && t-before<2 && (walking&&Math.floor(t*1.81)>Math.floor(before*1.81)))knock(210);
      for(const n of [64.8,65.2,67.1,74.5,77,77.32,90,100,105,108,111,116,117,180,184,194,205.6,206.3,209,217]){
        if(before>=0&&before<n&&t>=n&&t-before<2)knock(n<80?860:n>100?95:164);
      }
      before=t;
      air(pad?.12+.025*Math.sin(t):wind?(t<226?.32:.077+.032*Math.sin(t*1.8)):remote?.09+thrust*.73:.012+.29*thrust);
      bass(pad?.23:t>=206&&t<209?.44:thrust*(remote?4.3:2.9),t>=116?.013:.097);
      hull((pad&&t>=48?.42:0)+thrust*(1+.33*Math.sin(t*28)),.018);
      hiss(t>=84&&t<90?.16:remote?.06+thrust*.36:wind&&t<226?.078:pad?.031:.006);
      radio(r?.065+.021*Math.cos(t*31):0,.012);
    },
  };
}

// One pass through the same graph for fixed-time frame capture. It has
// its own clock so GPU readback cannot stretch footsteps or the radio.
export async function soundtrack(){
  const ac=new OfflineAudioContext(1,48000*240,48000);
  const f=engine(ac,true);
  for(let i=0;i<240*30;i++)f.update(i/30,true);
  return (await ac.startRendering()).getChannelData(0);
}
