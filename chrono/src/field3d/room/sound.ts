/* field3d/room/sound.ts — the scene's sound, made in the browser: no file is fetched, nothing plays before a gesture.
   Each layer of the scene's data (types/sandbox.ts SoundLayer) is a small synthesiser on a shared deterministic noise; its level
   follows the space the listener stands in, and the fire and bellows follow the furnace's state. The layers are reconstructions and
   the scene's data says so; this file only makes them audible. */

import type { SoundLayer } from '../../types/sandbox';

export interface Listening { space: string; walking: boolean; fire: number; seconds: number }

export function createRoomSound(layers: SoundLayer[]) {
  const ctx = new AudioContext();
  const main = ctx.createGain();
  main.gain.value = 0.5;
  main.connect(ctx.destination);
  /* two seconds of noise, the same every visit */
  const noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate), wave = noise.getChannelData(0);
  let seed = 1748;
  for (let i = 0; i < wave.length; i++) { seed = Math.imul(seed, 1664525) + 1013904223 | 0; wave[i] = seed / 2147483648; }
  const loops: AudioScheduledSourceNode[] = [];
  /* a source with a place in the room is heard from where it is: the fire from the hearth, the crowd from the square */
  const panners = new Map<string, PannerNode>();
  function bed(type: BiquadFilterType, freq: number, q: number, placed = ''): { gain: GainNode; filter: BiquadFilterNode } {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noise; src.loop = true;
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
    gain.gain.value = 0;
    if (placed) {
      const p = new PannerNode(ctx, { panningModel: 'equalpower', distanceModel: 'inverse', refDistance: 2.5, rolloffFactor: 0.8 });
      panners.set(placed, p);
      src.connect(filter).connect(gain).connect(p).connect(main);
    } else src.connect(filter).connect(gain).connect(main);
    src.start();
    loops.push(src);
    return { gain, filter };
  }
  function blip(freq: number, dur: number, level: number, type: OscillatorType = 'triangle', when = ctx.currentTime) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(level, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(main);
    o.start(when); o.stop(when + dur + 0.02);
    o.onended = () => { o.disconnect(); g.disconnect(); };
  }
  function burst(freq: number, dur: number, level: number, when = ctx.currentTime) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3;
    g.gain.setValueAtTime(level, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f).connect(g).connect(main);
    s.start(when, (freq * 7) % 1.5, dur + 0.05);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  const beds = new Map<SoundLayer['id'], { gain: GainNode; filter: BiquadFilterNode }>();
  for (const l of layers) {
    if (l.id === 'fire') beds.set('fire', bed('lowpass', 900, 0.7, 'fire'));
    else if (l.id === 'wind') beds.set('wind', bed('bandpass', 420, 0.6));
    else if (l.id === 'bellows') beds.set('bellows', bed('lowpass', 300, 0.9, 'fire'));
    else if (l.id === 'water') beds.set('water', bed('lowpass', 520, 0.4));
    else if (l.id === 'crowd') beds.set('crowd', bed('bandpass', 700, 0.5));
    else if (l.id === 'rain') beds.set('rain', bed('highpass', 1700, 0.3));
  }
  let lastTick = -1, lastStep = 0, lastQuill = 0, lastGlass = 0, lastBell = -1, lastPop = 0, disposed = false;
  const level = (l: SoundLayer, space: string) => (l.space === '*' || l.space === space ? l.gain : l.gain * 0.18);
  return {
    async play() { if (!disposed && ctx.state !== 'running') await ctx.resume(); },
    /** where the listener stands and looks, and where the placed sources are (metres of the scene) */
    listen(at: { x: number; y: number; z: number }, forward: { x: number; y: number; z: number }, sources: Record<string, { x: number; y: number; z: number }>) {
      if (disposed) return;
      const l = ctx.listener, t = ctx.currentTime;
      if (l.positionX) {
        l.positionX.setTargetAtTime(at.x, t, 0.05); l.positionY.setTargetAtTime(at.y, t, 0.05); l.positionZ.setTargetAtTime(at.z, t, 0.05);
        l.forwardX.setTargetAtTime(forward.x, t, 0.05); l.forwardY.setTargetAtTime(forward.y, t, 0.05); l.forwardZ.setTargetAtTime(forward.z, t, 0.05);
      }
      for (const [id, p] of panners) { const s = sources[id]; if (s) { p.positionX.value = s.x; p.positionY.value = s.y; p.positionZ.value = s.z; } }
    },
    /** the sound of a thing taken into the hand, by what it is made of */
    touch(feel: string) {
      if (disposed || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      if (feel === 'metal') { blip(880, 0.9, 0.18, 'sine'); blip(1320, 0.6, 0.08, 'sine', now + 0.005); blip(2093, 0.4, 0.04, 'sine', now + 0.01); }
      else if (feel === 'glass') { blip(2600, 0.7, 0.12, 'sine'); blip(3900, 0.5, 0.06, 'sine', now + 0.01); }
      else if (feel === 'paper') { for (let i = 0; i < 4; i++) burst(3800 + i * 400, 0.08, 0.12, now + i * 0.05); }
      else if (feel === 'cloth') burst(900, 0.35, 0.14);
      else if (feel === 'stone') { burst(220, 0.18, 0.5); blip(140, 0.2, 0.15, 'sine'); }
      else if (feel === 'clay') { burst(600, 0.1, 0.35); blip(420, 0.12, 0.1, 'triangle'); }
      else { burst(420, 0.12, 0.4); blip(260, 0.15, 0.1, 'triangle'); }
    },
    async pause() { if (!disposed && ctx.state === 'running') await ctx.suspend(); },
    update(f: Listening) {
      if (disposed || ctx.state !== 'running') return;
      const now = ctx.currentTime, t = f.seconds;
      for (const l of layers) {
        const g = level(l, f.space), b = beds.get(l.id);
        if (b) {
          let v = g;
          if (l.id === 'fire') v = g * (0.15 + 0.85 * f.fire) * (0.8 + 0.2 * Math.sin(t * 7.3) * Math.sin(t * 2.1));
          if (l.id === 'bellows') v = g * f.fire * Math.max(0, Math.sin(t * 1.6)) ** 2;
          if (l.id === 'wind') { v = g * (0.55 + 0.45 * Math.sin(t * 0.21) * Math.sin(t * 0.07)); b.filter.frequency.setTargetAtTime(380 + 160 * Math.sin(t * 0.13), now, 0.4); }
          /* rain comes in sheets: thicker and thinner by the clock */
          if (l.id === 'rain') v = g * (0.75 + 0.18 * Math.sin(t * 0.31) + 0.07 * Math.sin(t * 1.7 + 0.8));
          b.gain.gain.setTargetAtTime(v, now, 0.25);
          continue;
        }
        if (l.id === 'clock' && Math.floor(t) !== lastTick) { lastTick = Math.floor(t); blip(lastTick % 2 ? 2600 : 2100, 0.03, g * 0.5, 'square'); }
        if (l.id === 'quill' && t - lastQuill > 2.6 + 1.9 * ((Math.floor(t) * 13) % 7) / 7) {
          lastQuill = t;
          for (let i = 0; i < 5; i++) burst(5200 + i * 180, 0.07, g * 0.35, now + i * 0.09);
        }
        if (l.id === 'glass' && t - lastGlass > 9 + ((Math.floor(t) * 7) % 5)) { lastGlass = t; blip(2900, 0.9, g * 0.25, 'sine'); blip(4350, 0.6, g * 0.12, 'sine', now + 0.01); }
        if (l.id === 'bells' && Math.floor(t / 4) !== lastBell) { lastBell = Math.floor(t / 4); blip(196, 3.5, g * 0.3, 'sine'); blip(392.5, 2.6, g * 0.12, 'sine'); }
        if (l.id === 'steps' && f.walking && t - lastStep > 0.52) { lastStep = t; burst(180, 0.12, g * 0.6); }
      }
      /* the fire's crackle: pops at irregular, deterministic moments, more of them as it burns */
      if (f.fire > 0 && t - lastPop > 0.25 + 1.2 * (1 - f.fire) + ((Math.floor(t * 10) * 17) % 11) / 22) {
        lastPop = t;
        const fire = layers.find((l) => l.id === 'fire');
        if (fire) burst(1800 + ((Math.floor(t * 10) * 31) % 9) * 260, 0.05, level(fire, f.space) * 0.8 * f.fire);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const s of loops) { try { s.stop(); } catch { /* already stopped */ } s.disconnect(); }
      for (const b of beds.values()) { b.filter.disconnect(); b.gain.disconnect(); }
      for (const p of panners.values()) p.disconnect();
      main.disconnect();
      void ctx.close();
    },
  };
}
