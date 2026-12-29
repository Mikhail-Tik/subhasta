import {mixer, type recordings} from './recordings';
import { randomSequence } from '../gagarin-1961/workshop';
import { B, core, cutoff } from './flight';
import { ease, frame, length, type Moment, wave } from './route';

// Same foley bus for live interaction and the 48 kHz release. No voices,
// music or separate effects on the video. The E5 mix remains selectable.
export function foley(ac:BaseAudioContext,offline=false,bank?:Awaited<ReturnType<typeof recordings>>){
  const out=ac.createGain();out.gain.value=0;
  const limit=ac.createDynamicsCompressor();
  limit.threshold.value=-10;limit.ratio.value=5;limit.attack.value=.003;
  out.connect(limit);
  if(!bank)limit.connect(ac.destination);
  else{
    limit.threshold.value=-5;limit.knee.value=6;limit.attack.value=.001;
    const clip=ac.createWaveShaper();
    clip.curve=Float32Array.from({length:4097},(_,i)=>.778*Math.tanh((i/2048-1)*1.62));
    clip.oversample='2x';
    limit.connect(clip).connect(ac.destination);
  }
  const data=ac.createBuffer(1,ac.sampleRate*9,ac.sampleRate);
  const a=data.getChannelData(0),rand=randomSequence(1961);
  for(let i=0;i<a.length;i++)a[i]=2*rand()-1;
  const noise=ac.createBufferSource();noise.buffer=data;noise.loop=true;noise.start();
  let at=0,last=-1;
  const instant=()=>offline?at:ac.currentTime;
  const tape=bank&&mixer(ac,bank,out,limit,instant);
  function layer(hz:number,q:number){
    const f=ac.createBiquadFilter(),amp=ac.createGain();
    f.type='bandpass';f.frequency.value=hz;f.Q.value=q;amp.gain.value=0;
    noise.connect(f).connect(amp).connect(out);
    return (level:number,frequency=hz)=>{
      amp.gain.setTargetAtTime(level,instant(),.024);
      f.frequency.setTargetAtTime(frequency,instant(),.048);
    };
  }
  function tap(hz:number,size:number,decay=.08,delay=0,dest:AudioNode=out) {
    const t=instant()+delay;
    const f=ac.createBiquadFilter(),amp=ac.createGain(),src=ac.createBufferSource();
    src.buffer=data;f.type='bandpass';f.frequency.value=hz;f.Q.value=2.4;
    amp.gain.setValueAtTime(size,t);amp.gain.exponentialRampToValueAtTime(.00001,t+decay*7);
    src.connect(f).connect(amp).connect(dest);
    src.start(t,rand()*4);src.stop(t+decay*7);
  }
  function click(id:number,hz:number){
    if(tape)return tape.click(id);
    // A click remains audible when the teacher has frozen mission time.
    tap(hz,id>=17?.66:.82,.026,0,limit);tap(hz*3,.15,.016,.025+id*.003,limit);
  }
  const air=layer(417,.89),fan=layer(811,4.5),breath=layer(1080,1.6),radio=layer(2310,1.25),
    low=layer(57,1.21),growl=layer(128,1.9),rattle=layer(399,2.4),pulse=layer(68,2);
  const impacts=[
    [4.9,182],[5.9,201],[6.6,178],[7.2,198],[7.8,215],[8.45,199],[9.34,180],[12.3,145],[20,105],
    [29,750],[35.3,470],[54.7,575],[56.4,485],[57.88,113],[58.18,804],[58.71,528],
    [60,641],[64.54,402],[65.2,795],[66.8,278],[70.35,267],[72.77,135],[73.03,547],[73.75,662],
    [79.6,1160],[97.68,514],[98.4,732],[100.22,536],[106.85,244],[112,622],[129.6,93],[137,477],
    [175,62,5],[182,119,4],[210.7,112,2],[211,63,3],[257,82,2.8],[266,98,1.7],
    [271.35,1292,.32],[322.26,715,.22],[350.83,540,.31],[377.8,176,.14],[414.3,715,.23],
  ];
  const silent=()=>out.gain.setTargetAtTime(0,instant(),.018);
  function update(p:Moment,enabled:boolean,v=1,vent=1,rx=1){
    const {s,t,rumble,power,shock}=p;at=s;
    if(!enabled){silent();return;}
    const inside=ease(s,20,23), sealed=ease(s,105,107);
    const coast=t>=cutoff;
    const sound=coast?wave(s,265.88,265.99,266.23,266.64)+ease(s,267,272):1;
    tape?.update(p,vent,last);
    out.gain.setTargetAtTime(sound*(tape?(coast?.677:.90):.72),instant(),coast?.014:.04);
    for(const [when,hz,size] of impacts)if(last<when&&s>=when&&s-last<2){
      if(tape&&!size){tape.play(hz>460?'toggle':'click',.68);continue;}
      tap(hz,size??1.18,size ? .135:.066);
      tap(hz*3.86,size ? .87:.38,.025,.054);
      tap(hz*1.5,size ? .75:.48,.052,.112);
    }
    const ramp=(start:number,duration:number)=>{
      const u=Math.max(0,s-start);
      return u<duration?u*u/(2*duration):u-duration/2;
    };
    const beat=s*64/60+(ramp(92,64)-ramp(257,30))*40/60;
    const phase=beat%1;
    const breathing=.5+.5*Math.sin(s*2*Math.PI*24/60+.3*Math.sin(s*.75));
    pulse(inside*(.35+.58*p.burden)*(.95*Math.exp(-phase*16)+.67*Math.exp(-Math.abs(phase-.26)*27)));
    if(tape){
      air((.53+.17*Math.sin(.6*s))*(1-inside)+.12*p.gap);
      radio(p.words?(.22+.03*Math.cos(59*s))*v*rx:0);
      last=s;return;
    }
    breath((.024+sealed*.166+p.burden*.15)*breathing**2,880+271*breathing);
    air(.35*(1-inside)+.07+.27*p.gap*inside+.032*Math.sin(s*1.08));
    fan(vent*(inside*.147+.19*wave(s,12,13,19,20)),s<22?185:836+22*Math.sin(s*.84));
    radio(p.words?(.11+.023*Math.cos(59*s))*v*rx:0);
    const change=wave(s,174.9,175,175.43,176.3)+wave(s,209,210,211,212);
    low(power*(4.27+.38*Math.sin(s*12))*(1-.84*change),t<B?50-17*rumble:t<core?67:86);
    growl((power*1.48+shock*.79)*(1-.94*change),t<B?138-rumble*44:t<core?173:210);
    rattle(shock*.72+wave(s,120,120.3,121.6,123)*.46+wave(s,128.6,129,130,131)*.69);
    last=s;
  }
  return {update,click,silent};
}
export async function soundtrack(bank?:Awaited<ReturnType<typeof recordings>>){
  const sampleRate=48000,ac=new OfflineAudioContext(1,length*sampleRate,sampleRate);
  const sound=foley(ac,true,bank);
  for(let i=0;i<length*30;i++)sound.update(frame(i/30),true,i/30<112?.68:1);
  return (await ac.startRendering()).getChannelData(0);
}
