import reel from './study.mp3?url&no-inline';
import { inner } from './induction';

// 0…12 room, 12…14 paper and sleeve, 14…14.5 contact.
// One decoded mono reel. Nothing starts before the first gesture.
export function study(signal: AbortSignal) {
  let ctx: AudioContext | undefined, tape: AudioBuffer | undefined;
  let master: WaveShaperNode;
  let rub: GainNode | undefined, source: AudioBufferSourceNode | undefined;
  let enabled=true, paused=false, failed=false;

  function sync() {
    if (!ctx || signal.aborted) return;
    if (!enabled || paused || document.hidden) void ctx.suspend();
    else void ctx.resume();
  }
  function play(start: number, end: number, level: number, repeat=true) {
    const c=ctx!, node=c.createBufferSource(), gain=c.createGain();
    node.buffer=tape!;
    node.connect(gain).connect(master);
    gain.gain.value=level;
    node.loop=repeat;
    node.loopStart=start;
    node.loopEnd=end;
    if (repeat) node.start(0,start);
    else node.start(0,start,end-start);
    return {node,gain};
  }
  function start() {
    if (failed || !enabled || !window.AudioContext) return;
    if (!ctx) {
      const c=ctx=new AudioContext();
      // Preserve quiet details. Only the loudest transients reach the knee.
      master=c.createWaveShaper();
      master.curve=Float32Array.from({length:8193},(_,i)=>.69*Math.tanh((i/4096-1)*4.5));
      master.oversample='4x';
      master.connect(c.destination);
      void fetch(reel,{signal}).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(buf=>{
        if (signal.aborted) return;
        tape=buf;
        play(0,12,.18);
        const slide=play(12,14,0);
        source=slide.node; rub=slide.gain;
      }).catch(()=>{ failed=true; });
    }
    sync();
  }
  function motion(from: number, to: number, dt: number, contact=true) {
    if (!rub || !source || !ctx || !enabled || paused) return;
    const t=ctx.currentTime;
    const speed=Math.min(1,Math.abs(to-from)/(240*dt));
    const gain=speed ? (.78+speed*.92)*(Math.max(from,to)>13?1:.22) : 0;
    if (speed) source.playbackRate.setTargetAtTime(.72+speed*.47,t,.045);
    rub.gain.setTargetAtTime(gain,t,speed?.021:.043);
    if (contact && to===inner && from<inner) play(14,14.49,.85+speed*.84,false);
  }
  document.addEventListener('visibilitychange',sync,{signal});
  signal.addEventListener('abort',()=>{void ctx?.close();},{once:true});
  return {start,motion,
    pause(on:boolean) { paused=on; sync(); },
    toggle() { enabled=!enabled; if(enabled) start(); else sync(); return enabled && !failed; }
  };
}
