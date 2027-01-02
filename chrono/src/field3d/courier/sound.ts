import { openBytes } from './cadence';
import road from './roadside.mp3?url&no-inline';
import url from './murmur.mp3?inline';
import { ear, RoadSound, sampleRate } from './hoof';
import type { Ride } from './ride';

export function sound() {
  let ctx: AudioContext | undefined, mix: RoadSound | undefined, start = 0;
  let heard = new Float32Array(0);
  let tape=new Float32Array(0);
  let stopped=false;
  async function unlock() {
    if (stopped || document.hidden) return;
    if (!ctx) {
      ctx = new AudioContext({sampleRate});
      const resume = ctx.resume();
      const decode=async(link:string)=>{
        const response=await fetch(link);
        if (!response.ok) throw new Error('Не открылась запись дороги');
        return ctx!.decodeAudioData(openBytes(await response.arrayBuffer()));
      };
      const [decoded,fx]=await Promise.all([decode(url),decode(road)]);
      tape=new Float32Array(fx.getChannelData(0));
      heard = new Float32Array(decoded.getChannelData(0));
      mix = new RoadSound(heard,tape);
      await resume;
    } else if (ctx.state==='suspended') await ctx.resume();
  }
  // An iPhone lets sound out only when the finger is lifted.
  for(const name of ['pointerdown','pointerup','touchend'])addEventListener(name, unlock);
  addEventListener('keydown', unlock);
  return {
    suspend(value:boolean) {
      stopped=value;
      if (ctx && value && ctx.state==='running') void ctx.suspend();
      if (ctx && !value && ctx.state==='suspended') void ctx.resume();
    },
    reset() { if (mix) mix = new RoadSound(heard,tape) },
    dispose() {
      for(const name of ['pointerdown','pointerup','touchend'])removeEventListener(name,unlock);
      removeEventListener('keydown',unlock);
      void ctx?.close();
    },
    update(r: Ride, glass: boolean) {
      if (stopped || !ctx || !mix || ctx.state!=='running') return;
      start = Math.max(start, ctx.currentTime);
      while (start < ctx.currentTime+.082) {
        const clip = ctx.createBuffer(2, sampleRate/30, sampleRate);
        mix.fill(ear(r, glass), clip.getChannelData(0), clip.getChannelData(1));
        const source = ctx.createBufferSource();
        source.buffer = clip; source.connect(ctx.destination); source.start(start);
        start += clip.duration;
      }
    }
  };
}
