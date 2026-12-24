/* field3d/room/sound.ts — the scene's sound, made in the browser: no file is fetched, nothing plays before a gesture.
   Each layer of the scene's data (types/sandbox.ts SoundLayer) is a small synthesiser on a shared deterministic noise; its level
   follows the space the listener stands in, and the fire and bellows follow the furnace's state. The layers are reconstructions and
   the scene's data says so; this file only makes them audible. */

import type { RoomScene, SoundLayer } from '../../types/sandbox';
import { createSong, type P3, type Song } from './song';

export interface Listening { space: string; outside?: boolean; walking: boolean; fire: number; seconds: number; /** 2.20: the hall's machines stand */ halted?: boolean }

/** a number of its own for each step, 0..1 */
const footOf = (i: number): number => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

/** where the scene's recorded parts are read from (the page names it: the website ../audio/, the preview audio/) */
const audioBase = (): string => (typeof window !== 'undefined' && window.__CHRONO_AUDIO) || 'audio/';

export function createRoomSound(layers: SoundLayer[], ground: { snow?: boolean; crowd?: boolean } = {}, scene?: Pick<RoomScene, 'song' | 'people'>) {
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
  function burst(freq: number, dur: number, level: number, when = ctx.currentTime, q = 3) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(level, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f).connect(g).connect(main);
    s.start(when, (freq * 7) % 1.5, dur + 0.05);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  /** a foot on frozen snow: the crust gives way in a run of short dry squeaks that climb and close, over a dull press of the sole */
  function creak(level: number, own: number, when = ctx.currentTime) {
    const n = 7 + Math.floor(own * 4), base = 1500 + 900 * own;
    burst(170, 0.14, level * 0.55, when);
    for (let i = 0; i < n; i++) { const k = i / (n - 1); burst(base * (1 + 0.38 * k) * (1 + 0.05 * Math.sin(i * 2.4 + own * 9)), 0.026, level * (0.35 + 0.9 * Math.sin(Math.PI * (0.15 + 0.8 * k))), when + 0.02 + 0.17 * k * (0.85 + 0.3 * own), 11); }
  }
  const beds = new Map<SoundLayer['id'], { gain: GainNode; filter: BiquadFilterNode }>();
  for (const l of layers) {
    if (l.id === 'fire') beds.set('fire', bed('lowpass', 900, 0.7, 'fire'));
    else if (l.id === 'wind') beds.set('wind', bed('bandpass', 420, 0.6));
    else if (l.id === 'bellows') beds.set('bellows', bed('lowpass', 300, 0.9, 'fire'));
    else if (l.id === 'water') beds.set('water', bed('lowpass', 520, 0.4));
    else if (l.id === 'crowd') beds.set('crowd', bed('bandpass', 700, 0.5));
    else if (l.id === 'rain') beds.set('rain', bed('highpass', 1700, 0.3));
    else if (l.id === 'looms') beds.set('looms', bed('bandpass', 260, 0.5));
  }
  /* V-1: a song somebody of the scene begins (song.ts): each voice stands where its singer does — the mouth of one who sits, of one
     who stands, the garmon on the knees */
  const song: Song | null = scene?.song ? createSong(ctx, scene.song, audioBase(), (who): P3 | null => {
    const f = scene.people?.find((p) => p.id === who);
    if (!f) return null;
    const plays = f.does?.some((d) => d.act === 'play');
    return { x: f.at[0], y: (plays ? 0.55 : 0.93) * (f.height ?? 1.68) - (f.pose === 'sit' && !plays ? 0.42 : 0), z: f.at[1] };
  }, typeof matchMedia !== 'function' || !matchMedia('(pointer: coarse)').matches) : null;
  /* an old recording asked for by the reader: the scene steps back while it is heard */
  let old: HTMLAudioElement | null = null;
  let lastTick = -1, lastStep = 0, lastQuill = 0, lastGlass = 0, lastBell = -1, lastPop = 0, lastFoot = -1, lastClack = -1, lastClap = -1, lastBlow = -1, disposed = false;
  const level = (l: SoundLayer, space: string) => (l.space === '*' || l.space === space ? l.gain : l.gain * 0.18);
  return {
    async play() { if (disposed) return; song?.begin(); if (ctx.state !== 'running') await ctx.resume(); },
    /** where the listener stands and looks, and where the placed sources are (metres of the scene) */
    listen(at: { x: number; y: number; z: number }, forward: { x: number; y: number; z: number }, sources: Record<string, { x: number; y: number; z: number }>) {
      if (disposed) return;
      song?.update(at);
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
    /** the line of the song heard now, for the screen */
    get heard() { return ctx.state === 'running' ? song?.heard() ?? null : null; },
    /** an old recording, by its file: heard from the reader's hand, not from the scene; null — put away. `over` — it has ended */
    recording(file: string | null, over: () => void = () => {}) {
      if (old) { old.onended = null; old.pause(); old = null; }
      const on = !!file && !disposed;
      song?.duck(on); main.gain.setTargetAtTime(on ? 0.04 : 0.5, ctx.currentTime, 0.25);
      if (!on) return;
      old = new Audio(audioBase() + file);
      old.onended = () => { this.recording(null); over(); };
      void old.play().catch(() => { this.recording(null); over(); });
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
          /* a weaving hall: a dull roar, and over it the clack of the shuttles nearest by, each on its own beat; stopped, it dies away */
          if (l.id === 'looms') {
            v = f.halted ? 0 : g;
            if (!f.halted && l.space === f.space && Math.floor(t * 11) !== lastClack) {
              lastClack = Math.floor(t * 11);
              const own = footOf(lastClack);
              if (own < 0.8) { burst(900 + 1500 * own, 0.035, g * (0.25 + 0.5 * footOf(lastClack + 31)), now, 5); burst(190, 0.05, g * 0.35, now + 0.01); }
            }
          }
          /* the song brings the murmur of people with it: the bed of noise stays under it, lower */
          if (l.id === 'crowd' && song?.murmurs) v = g * 0.3;
          b.gain.gain.setTargetAtTime(v, now, l.id === 'looms' ? 0.6 : 0.25);
          continue;
        }
        if (l.id === 'clock' && Math.floor(t) !== lastTick) { lastTick = Math.floor(t); blip(lastTick % 2 ? 2600 : 2100, 0.03, g * 0.5, 'square'); }
        if (l.id === 'quill' && t - lastQuill > 2.6 + 1.9 * ((Math.floor(t) * 13) % 7) / 7) {
          lastQuill = t;
          for (let i = 0; i < 5; i++) burst(5200 + i * 180, 0.07, g * 0.35, now + i * 0.09);
        }
        if (l.id === 'glass' && t - lastGlass > 9 + ((Math.floor(t) * 7) % 5)) { lastGlass = t; blip(2900, 0.9, g * 0.25, 'sine'); blip(4350, 0.6, g * 0.12, 'sine', now + 0.01); }
        if (l.id === 'bells' && Math.floor(t / 4) !== lastBell) { lastBell = Math.floor(t / 4); blip(196, 3.5, g * 0.3, 'sine'); blip(392.5, 2.6, g * 0.12, 'sine'); }
        const snow = !!ground.snow && f.outside === true;
        if (l.id === 'steps' && f.walking && t - lastStep > 0.52) { lastStep = t; if (snow) creak(g * 1.1, footOf(Math.floor(t / 0.52))); else burst(180, 0.12, g * 0.6); }
        /* joiners: two men, each with his own run of blows and rests; now and then a board set down */
        if (l.id === 'hammers' && Math.floor(t * 6) !== lastBlow) {
          lastBlow = Math.floor(t * 6);
          const near = lastBlow % 47 < 21 && lastBlow % 3 === 0, far = lastBlow % 61 > 30 && lastBlow % 4 === 1;
          if (near) { burst(520 + 90 * footOf(lastBlow), 0.05, g * 0.8, now, 4); blip(310, 0.06, g * 0.25, 'triangle', now); }
          if (far) burst(820, 0.04, g * 0.28, now, 5);
          if (lastBlow % 131 === 60) burst(170, 0.2, g * 0.9, now, 1.5);
        }
        /* the watchman's clapper: a wooden ball on its thong against the board, a run of strokes and a pause while he walks on */
        if (l.id === 'clapper' && Math.floor(t * 5) !== lastClap) {
          lastClap = Math.floor(t * 5);
          const beat = lastClap % 40;
          if (beat < 14 && beat % 7 !== 6) { burst(1150, 0.045, g * 0.9, now, 7); blip(720, 0.05, g * 0.3, 'triangle', now); }
        }
        /* a crowd on the snow is never quite still: here and there a foot creaks, at moments set by the clock */
        if (l.id === 'steps' && snow && ground.crowd && Math.floor(t / 0.24) !== lastFoot) { lastFoot = Math.floor(t / 0.24); const own = footOf(lastFoot + 77); if (own < 0.62) creak(g * (0.12 + 0.4 * own), own / 0.62); }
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
      if (old) { old.onended = null; old.pause(); old.removeAttribute('src'); old.load(); old = null; }
      song?.dispose();
      for (const s of loops) { try { s.stop(); } catch { /* already stopped */ } s.disconnect(); }
      for (const b of beds.values()) { b.filter.disconnect(); b.gain.disconnect(); }
      for (const p of panners.values()) p.disconnect();
      main.disconnect();
      void ctx.close();
    },
  };
}
