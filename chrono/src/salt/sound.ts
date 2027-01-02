import { REEL } from '../alkali/sound';
import url from '../alkali/reel.mp3?url&no-inline';

export type Cue = 'glass'|'click'|'hiss';
export interface SoundEvent { cue: Cue; at: number }

/** Same source segments and envelopes in the scene and in the recording.
 * The fuse stands for the flare. No water sounds from the sodium table. */
export async function track(ctx: BaseAudioContext) {
  const reel = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
  const master = ctx.createGain();
  master.gain.value = .83;
  // Keep the attack on a small speaker without clipping the glass or the
  // metal. Same gentle saturation in the live and offline signal paths.
  const limiter=ctx.createWaveShaper();
  limiter.curve=Float32Array.from({length:4097},(_,i)=>.60*Math.tanh(11*(i/2048-1)));
  limiter.oversample='2x';
  master.connect(limiter).connect(ctx.destination);
  function play(cue: Cue | 'fire', when=ctx.currentTime) {
    const [offset,duration] = REEL[cue];
    const node = ctx.createBufferSource(), gain = ctx.createGain();
    node.buffer = reel;
    node.connect(gain).connect(master);
    if (cue==='fire') {
      node.loop=true;
      node.loopStart=offset;
      node.loopEnd=offset+duration;
      gain.gain.value=.34;
      node.start(when,offset);
    } else {
      const env = gain.gain;
      if (cue==='hiss') {
        env.setValueAtTime(0,when);
        env.linearRampToValueAtTime(.86,when+.24);
        env.exponentialRampToValueAtTime(.26,when+3.6);
        env.linearRampToValueAtTime(0,when+5.6);
      } else gain.gain.value = cue==='glass'?.62:.68;
      node.start(when,offset,duration);
    }
  }
  play('fire');
  return { play };
}

export function sound() {
  let ctx: AudioContext | undefined;
  let ready: ReturnType<typeof track> | undefined;
  let on=false;
  function enable(yes:boolean) {
    on=yes;
    if (yes) {
      ctx ??= new AudioContext();
      ready ??= track(ctx);
      void ctx.resume();
    } else void ctx?.suspend();
  }
  return {
    enable,
    play(cue:Cue) { if (on) void ready?.then(t=>{ if(on) t.play(cue); }); },
    pause(paused:boolean) { if (ctx && on) void (paused ? ctx.suspend() : ctx.resume()); },
    close() { void ctx?.close(); },
    get on(){return on;}
  };
}
