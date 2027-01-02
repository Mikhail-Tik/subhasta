import url from './reel.mp3?url&no-inline';
import type { Cue } from './score';

/* Real recordings only (README.md): places in one reel, written by tools/alkali/reel.py. */
export const REEL = { cut: [.05, .5], tile: [.67, .2], click: [.99, .15], glass: [1.26, .35], drop: [1.73, .2], drop2: [2.05, .22], pop: [2.39, .28], hiss: [2.79, 6.6], fizz: [9.51, 9], fire: [18.63, 7.2] } as const;
const LEVEL: Record<Cue, number> = { cut: .8, tile: .55, click: .8, glass: .5, drop: .9, drop2: 1.1, pop: .9 };
type Bed = 'hiss' | 'fizz' | 'fire';
export function sound(offline?: BaseAudioContext) {
  let ac: BaseAudioContext | undefined = offline, reel: AudioBuffer | undefined, out: AudioNode | undefined, on = false;
  const beds: Partial<Record<Bed, { gain: GainNode; pan: StereoPannerNode }>> = {};
  async function open(): Promise<void> {
    if (!ac) ac = new AudioContext(); const lid = ac.createDynamicsCompressor(); lid.threshold.value = -9; lid.ratio.value = 6; const all = ac.createGain(); all.gain.value = 1.5; all.connect(lid).connect(ac.destination); out = all;
    reel = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
    for (const k of ['hiss', 'fizz', 'fire'] as const) {
      const s = ac.createBufferSource(), gain = ac.createGain(), pan = ac.createStereoPanner(), [a, d] = REEL[k]; gain.gain.value = 0;
      s.buffer = reel; s.loop = true; s.loopStart = a; s.loopEnd = a + d; s.connect(gain).connect(pan).connect(all); s.start(0, a); beds[k] = { gain, pan };
    }
  }
  let opened: Promise<void> | undefined;
  return {
    get on() { return on; },
    start(yes: boolean): Promise<void> { on = yes; if (!yes) { if (ac instanceof AudioContext) void ac.suspend(); return Promise.resolve(); } opened ??= open().catch(() => { on = false; }); if (ac && 'resume' in ac && !offline) void (ac as AudioContext).resume(); return opened; },
    play(c: Cue, loud = 1, at?: number, pan = 0): void {
      if (!on || !ac || !reel || !out) return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), [a, d] = REEL[c]; g.gain.value = LEVEL[c] * loud; p.pan.value = pan; s.buffer = reel; s.connect(g).connect(p).connect(out); s.start(at ?? 0, a, d);
    },
    /** the metal's own voice: how lively it is and where it runs */
    follow(heat: number, x: number, at?: number): void {
      if (!on || !ac) return; const t = at ?? ac.currentTime, set = (k: Bed, v: number): void => { const b = beds[k]; if (!b) return; b.gain.gain.setTargetAtTime(v, t, .07); b.pan.pan.setTargetAtTime(k === 'fire' ? .35 : Math.max(-.7, Math.min(.7, x * 7)), t, .06); };
      set('hiss', .95 * heat ** 1.3); set('fizz', .75 * heat); set('fire', .16);
    },
    pause(yes: boolean): void { if (on && ac instanceof AudioContext) void (yes ? ac.suspend() : ac.resume()); },
    close(): void { if (ac instanceof AudioContext) void ac.close(); },
  };
}
