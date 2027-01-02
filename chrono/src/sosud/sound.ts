import url from '../alkali/reel.mp3?url&no-inline';
import { REEL } from '../alkali/sound';
import type { Cue } from './score';

/* Звук только из настоящих записей: лента «Натрия» (src/alkali/README.md, библиотеки USC, CC0), здесь она пропущена через другие фильтры.
   Шипение в трещине и дутьё в трубку сделаны из одной записи, это замена, а не звук самого опыта. */
type Bed = 'fire' | 'blow' | 'leak';
const SRC: Record<Bed, readonly [number, number]> = { fire: REEL.fire, blow: REEL.hiss, leak: REEL.hiss };
const ONE: Partial<Record<Cue, [keyof typeof REEL, number, number]>> = { ring: ['click', .5, 1.15], hook: ['click', .85, .86], coal: ['tile', .35, .7], mark: ['click', .30, 1.5], tick: ['glass', .95, 1.5], seal: ['click', .25, 1.3] };
export function sound() {
  let ac: AudioContext | undefined, reel: AudioBuffer | undefined, out: AudioNode | undefined, on = false; const beds: Partial<Record<Bed, { g: GainNode; f: BiquadFilterNode }>> = {};
  async function open(): Promise<void> {
    ac = new AudioContext(); const lid = ac.createDynamicsCompressor(); lid.threshold.value = -9; lid.ratio.value = 6; const all = ac.createGain(); all.gain.value = 1.5; all.connect(lid).connect(ac.destination); out = all;
    reel = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
    for (const k of ['fire', 'blow', 'leak'] as const) {
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), [a, d] = SRC[k]; g.gain.value = 0; f.type = k === 'fire' ? 'lowshelf' : 'bandpass'; f.frequency.value = k === 'blow' ? 900 : k === 'leak' ? 4200 : 400; f.Q.value = k === 'leak' ? 7 : .8; if (k === 'fire') f.gain.value = 5;
      s.buffer = reel; s.loop = true; s.loopStart = a; s.loopEnd = a + d; s.connect(f).connect(g).connect(all); s.start(0, a); beds[k] = { g, f };
    }
  }
  let opened: Promise<void> | undefined;
  return {
    get on() { return on; },
    start(yes: boolean): Promise<void> { on = yes; if (!yes) { void ac?.suspend(); return Promise.resolve(); } opened ??= open().catch(() => { on = false; }); void ac?.resume(); return opened; },
    play(c: Cue, loud = 1, pan = 0): void { const e = ONE[c]; if (!on || !ac || !reel || !out || !e) return; const [k, v, rate] = e, s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), [a, d] = REEL[k]; g.gain.value = v * loud; p.pan.value = pan; s.playbackRate.value = rate; s.buffer = reel; s.connect(g).connect(p).connect(out); s.start(0, a, d); },
    /** угли рядом, дутьё, воздух в трещине: 0..1 */
    follow(fire: number, blow: number, leak: number): void { if (!on || !ac) return; const t = ac.currentTime, set = (k: Bed, v: number): void => { beds[k]?.g.gain.setTargetAtTime(v, t, .09); }; set('fire', .12 + .75 * fire); set('blow', .9 * blow); set('leak', 4.2 * leak ** .8); beds.leak?.f.frequency.setTargetAtTime(2600 + 2600 * leak, t, .15); },
    pause(yes: boolean): void { if (on) void (yes ? ac?.suspend() : ac?.resume()); },
    close(): void { void ac?.close(); },
  };
}
