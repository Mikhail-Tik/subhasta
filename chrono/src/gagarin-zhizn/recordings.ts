import { B, core } from './flight';
import { ease, wave, type Moment } from './route';

// V-10. Replacements documented in briefs/gagarin-zhizn/shag-6.
// Times delimit individual takes in two gapless atlases, in seconds.
type Bank={
  beds:AudioBuffer,strikes:AudioBuffer,
  cues:{beds:Record<string,{at:[number,number]}>,strikes:Record<string,{at:[number,number][]}>}
};
export async function recordings():Promise<Bank|undefined>{
  const base=(window.__CHRONO_AUDIO??'audio/')+'foley/cabin/';
  const decoder=new OfflineAudioContext(1,1,48000);
  async function open(file:string){
    const resp=await fetch(base+file);
    if(!resp.ok)throw Error(file+' '+resp.status);
    return resp;
  }
  const load=async(name:string)=>decoder.decodeAudioData(await (await open(name+'.mp3')).arrayBuffer());
  try{
    const [beds,strikes,cues]=await Promise.all([load('beds'),load('strikes'),open('foley.json').then(r=>r.json())]);
    return {beds,strikes,cues};
  }catch(error){
    console.warn('Звуки кабины недоступны. В основном пути будет тишина.',error);
  }
}

export function mixer(ac:BaseAudioContext,bank:Bank,out:GainNode,limiter:AudioNode,instant:()=>number){
  const {beds,strikes,cues}=bank;
  function loop(id:string){
    const src=ac.createBufferSource(),amp=ac.createGain();
    const [offset,duration]=cues.beds[id].at;
    src.buffer=beds;src.loop=true;src.loopStart=offset;src.loopEnd=offset+duration;
    amp.gain.value=0;
    src.connect(amp).connect(out);
    src.start(0,offset);
    return (gain:number,pitch=1)=>{
      amp.gain.setTargetAtTime(gain,instant(),.043);
      src.playbackRate.setTargetAtTime(pitch,instant(),.12);
    };
  }
  const fan=loop('fan'),watch=loop('watch'),breath=loop('helmet'),motor=loop('roar-cabin');
  let seq=0;
  function play(id:string,level:number,delay=0,dest:AudioNode=out){
    const cuts=cues.strikes[id].at;
    const [start,len]=cuts[(seq++)%cuts.length];
    const gain=ac.createGain(),src=ac.createBufferSource(),t=instant()+delay;
    gain.gain.value=level;
    src.buffer=strikes;src.connect(gain).connect(dest);src.start(t,start,len);
  }
  function click(i:number){
    play(i<15?'toggle':i>=24?'suit-move':'click',.71,0,limiter);
    if(i===26||i===22)play('suit',.53,.1,limiter);
  }
  const rustle=[20,22,26,35,56,64,76,91,98,107,134,140,175,211,258,271,284,295,302,315,327,345,358,371,381,402,422,446,472];
  function update(p:Moment,vent:number,last:number){
    const {s,t,power}=p,inside=ease(s,20,23),quiet=ease(s,265,269),sealed=ease(s,105,107);
    // The in-cabin take fades into the engine bed. No exterior takes.
    const change=wave(s,174.9,175,175.43,176.3)+wave(s,209,210,211,212);
    const arrive=(u:number)=>last<u&&s>=u&&s-last<2;
    if(arrive(137))play('liftoff-cabin',1.81);
    for(const mark of rustle)if(arrive(mark))play(mark%2?'suit':'suit-move',.5+quiet*.27);
    if(!sealed&&arrive(Math.floor(s/4.8)*4.8)){
      play('breath-in',.53);play('breath-out',.48,1.48);
    }
    breath(sealed*(.76+.33*p.burden+.46*quiet),1+.13*p.burden+.034*Math.sin(s*.26));
    watch(inside*(.49+.29*quiet));
    fan(vent*inside*(1.06+.51*quiet),1+.024*Math.cos(.49*s));
    motor((.61*wave(s,121,135,137,138)+power*(1.92*ease(s,146,150)+.49))*(1-.93*change),t<B?.94-.19*p.rumble:t<core?1:1.13);
  }
  return {click,play,update};
}
