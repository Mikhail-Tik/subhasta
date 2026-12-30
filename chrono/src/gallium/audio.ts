import url from './desk.mp3?url&no-inline';

// Times in the local recording reel. Credits in briefs/himiya-gallij/shag-1 and shag-2.
const cuts = {
  page:[19.25,.56,.22], weight:[20,.24,.32], pans:[20.5,.49,.23], pen:[21.25,.13,.19], paper:[21.65,.33,.24], pen2:[22.25,.12,.18],
  click: [0,.15,.42], glass: [.25,.35,.42], move: [.75,.31,.33], sleeve: [1.25,1.605,.34],
  inhale: [3,1.08,.096], exhale: [4.25,1,.12], fire: [5.5,8,.072], arc: [13.7,5.3,.38],
} as const;
export type Cut = keyof typeof cuts;
export function sound() {
  let context: AudioContext | undefined, loaded: Promise<AudioBuffer> | undefined, enabled=false;
  let arc: GainNode | undefined, fire: GainNode | undefined;
  function play(which:Cut) {
    if(!context || !enabled || !loaded)return;
    const ctx=context;
    void loaded.then(buffer=>{
      if(!enabled)return;
      const [from,len,level]=cuts[which], src=ctx.createBufferSource(), gain=ctx.createGain();
      gain.gain.value=level;
      src.buffer=buffer;src.connect(gain).connect(ctx.destination);
      if(which==='arc'||which==='fire'){
        if(which==='arc'){arc=gain;gain.gain.value=0;}
        else fire=gain;
        src.loop=true;src.loopStart=from;src.loopEnd=from+len;
        src.start(0,from);
      } else src.start(0,from,len);
    }).catch(()=>{ enabled=false; });
  }
  function start(on:boolean) {
    enabled=on;
    if(!on){void context?.suspend();return;}
    if(!context) {
      context=new AudioContext();
      const ctx=context;
      loaded=fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b));
      play('arc');play('fire');
    }
    void context.resume();
  }
  return { start, play, pause(on:boolean){
    if(context&&enabled)void (on?context.suspend():context.resume());
  }, update(level:number) {
    if(!context || !enabled)return;
    arc?.gain.setTargetAtTime(cuts.arc[2]*level,context.currentTime,.052);
    fire?.gain.setTargetAtTime(cuts.fire[2]*(level>0?.3:1),context.currentTime,.11);
  }, close:()=>context?.close() };
}
