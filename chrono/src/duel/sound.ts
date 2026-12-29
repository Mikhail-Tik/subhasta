/** What is heard: the wind in the field and in the spruces, dry snow over the crust; every boot, his own near and the others' from where they
 *  are; cloth, buttons, breath. Nothing is recorded: each sound is worked out from noise when the place opens (they are reconstructions).
 *  The same score can be played live or written to a file (`score`), so a recording sounds as the place does. */
export type Voice = 'stamp' | 'tread' | 'pull' | 'cloth' | 'button' | 'out' | 'in' | 'fall';
export interface Heard { t: number; voice: Voice; loud: number; pan: number; rate: number; low?: number }
const RATE = 44100;

const samples = (s: number): Float32Array<ArrayBuffer> => new Float32Array(Math.round(s * RATE));
/** a resonant band out of noise */
function band(x: Float32Array, f: number, q: number): Float32Array<ArrayBuffer> {
  const w = 2 * Math.PI * f / RATE, a = Math.sin(w) / (2 * q), b0 = a / (1 + a), a1 = -2 * Math.cos(w) / (1 + a), a2 = (1 - a) / (1 + a), y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = b0 * (x[i]! - (x[i - 2] ?? 0)) - a1 * (y[i - 1] ?? 0) - a2 * (y[i - 2] ?? 0);
  return y;
}
const under = (x: Float32Array, f: number): Float32Array<ArrayBuffer> => { const k = 1 - Math.exp(-2 * Math.PI * f / RATE), y = new Float32Array(x.length); let v = 0; for (let i = 0; i < x.length; i++) { v += (x[i]! - v) * k; y[i] = v; } return y; };

/** the store of sounds, several of each so that no two steps are the same */
function store(): Record<Voice, Float32Array<ArrayBuffer>[]> {
  let k = 27011837;
  const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  const noise = (s: number): Float32Array<ArrayBuffer> => { const x = samples(s); for (let i = 0; i < x.length; i++) x[i] = rand() * 2 - 1; return x; };
  const add = (to: Float32Array, x: Float32Array, at: number, g: number, shape: (u: number) => number): void => { const o = Math.round(at * RATE); for (let i = 0; i < x.length && o + i < to.length; i++) to[o + i]! += x[i]! * g * shape(i / x.length); };
  const hump = (a: number) => (u: number): number => (u < a ? u / a : ((1 - u) / (1 - a)) ** 2);
  /** the crust and the pressed grains giving way: many short grains, close together where the weight comes on */
  const crunch = (long: number, many: number, lo: number, hi: number, g: number, early: number): Float32Array<ArrayBuffer> => {
    const out = samples(long + .25), n = noise(.05);
    for (let i = 0; i < many; i++) { const u = rand() ** early, f = lo * (hi / lo) ** rand(), l = .004 + .018 * rand(), x = band(n.slice(Math.floor(rand() * 900), Math.floor(rand() * 900) + Math.round(l * RATE) + 60), f, 1.1 + 2 * rand()); add(out, x, .01 + u * long, g * (.35 + rand()) * (1 - .6 * u), hump(.15)); }
    return out;
  };
  const set = <X>(n: number, fn: (i: number) => X): X[] => Array.from({ length: n }, (_, i) => fn(i));
  const peak = (x: Float32Array<ArrayBuffer>, to: number): Float32Array<ArrayBuffer> => { let m = 1e-6; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i]! *= to / m; return x; };
  return {
    /* into whole snow: the crust breaks, the leg goes down with a long dull crumple, a thud when it finds the bottom */
    stamp: set(7, () => { const o = crunch(.34, 130, 380, 2600, 1.5, 1.2); add(o, under(noise(.40), 520), .0, 1.1, hump(.35)); add(o, under(under(noise(.16), 120), 120), .20, 7, hump(.12)); return peak(o, .9); }),
    /* on the trodden way: dry pressed snow creaks at some six degrees of frost */
    tread: set(8, () => { const o = crunch(.17, 90, 700, 4200, 1.2, 1.5), f = 620 + 260 * rand(), c = band(band(noise(.17), f, 9), f * 1.04, 9); add(o, c, .02, 9, (u) => Math.sin(Math.PI * u) * (.5 + .5 * Math.sin(u * 60))); add(o, under(under(noise(.09), 150), 150), 0, 4, hump(.1)); return peak(o, .85); }),
    pull: set(5, () => { const o = crunch(.30, 50, 500, 3200, .8, .8); add(o, band(noise(.34), 900, .5), .03, .9, (u) => Math.sin(Math.PI * u) ** 2 * u); return peak(o, .6); }),
    cloth: set(5, () => { const o = samples(.75), n = band(noise(.7), 1500 + 900 * rand(), .45); add(o, n, 0, 1, (u) => Math.sin(Math.PI * u) ** 1.5 * (.4 + .6 * Math.abs(Math.sin(u * (9 + 8 * rand())))) ); return peak(under(o, 3400), .5); }),
    button: set(3, () => { const o = samples(.16); add(o, band(noise(.012), 2100 + 700 * rand(), 5), .0, 6, hump(.05)); add(o, band(noise(.05), 900, 1), .02, 1.4, hump(.3)); return peak(o, .4); }),
    out: set(4, () => { const o = samples(1.35), n = noise(1.3); add(o, band(n, 780, .7), 0, 1, (u) => Math.sin(Math.PI * u ** .6) ** 1.4); add(o, band(n, 2300, .8), 0, .5, (u) => Math.sin(Math.PI * u ** .5) ** 2); return peak(o, .5); }),
    in: set(3, () => { const o = samples(.95), n = noise(.9); add(o, band(n, 1500, .9), 0, 1, (u) => Math.sin(Math.PI * u ** 1.4) ** 1.6); add(o, band(n, 3300, 1), 0, .4, (u) => Math.sin(Math.PI * u ** 1.6) ** 2); return peak(o, .4); }),
    fall: set(1, () => { const o = crunch(.5, 90, 400, 2400, .7, 1.6); add(o, under(under(noise(.5), 210), 210), 0, 9, hump(.06)); add(o, band(noise(.7), 900, .5), 0, 1.4, hump(.08)); return peak(o, .95); }),
  };
}

interface Wind { set(t: number, gust: number, yaw: number, cold: number): void }
function wind(ctx: BaseAudioContext, to: AudioNode): Wind {
  const long = Math.round(ctx.sampleRate * 7), b = ctx.createBuffer(1, long, ctx.sampleRate), d = b.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < long; i++) { const w = Math.random() * 2 - 1; brown = brown * .985 + w * .10; d[i] = brown * .55 + w * .12; }
  /* the ends meet without a click */
  for (let i = 0, n = 4000; i < n; i++) { const k = i / n; d[i] = d[i]! * k + d[long - n + i]! * (1 - k); }
  const voice = (type: BiquadFilterType, f: number, q: number, rate: number, into: AudioNode, off: number): [GainNode, BiquadFilterNode] => {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = b; src.loop = true; src.loopEnd = (long - 4000) / ctx.sampleRate; src.playbackRate.value = rate;
    filter.type = type; filter.frequency.value = f; filter.Q.value = q; gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(into); src.start(0, off);
    return [gain, filter];
  };
  const side = ctx.createStereoPanner(), bed = ctx.createGain(); bed.gain.value = .40; bed.connect(to); side.connect(bed);
  const [low] = voice('lowpass', 210, .4, 1, bed, .3), [wood, tone] = voice('bandpass', 520, .75, .87, side, 2.1), [hiss] = voice('highpass', 3600, .3, 1.13, side, 4.2), [ear] = voice('bandpass', 760, .7, .7, bed, 1.2);
  return {
    set(t, g, yaw, cold) {
      low.gain.setTargetAtTime((.20 + .28 * g) * (1 + .55 * cold), t, .5); wood.gain.setTargetAtTime((.035 + .17 * g * g) * (1 + .5 * cold), t, .35); hiss.gain.setTargetAtTime((.010 + .034 * g * g) * (1 + .8 * cold), t, .25);
      ear.gain.setTargetAtTime(.10 * cold * g, t, .4); tone.frequency.setTargetAtTime(380 + 260 * g, t, .4);
      side.pan.setTargetAtTime(-.55 * Math.cos(yaw - .6), t, .2);                 // it comes from ahead and to the left
    },
  };
}

function player(ctx: BaseAudioContext, to: AudioNode): (h: Heard, at: number) => void {
  const all = Object.fromEntries(Object.entries(store()).map(([k, v]) => [k, v.map((x) => { const b = ctx.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0); return b; })])) as Record<Voice, AudioBuffer[]>;
  let n = 0;
  return (h, at) => {
    const src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), some = all[h.voice];
    n = (n * 5 + 3) % 97; src.buffer = some[n % some.length]!; src.playbackRate.value = h.rate; g.gain.value = h.loud; p.pan.value = Math.max(-1, Math.min(1, h.pan));
    let last: AudioNode = src.connect(g);
    if (h.low) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = h.low; last = last.connect(f); }
    last.connect(p).connect(to); src.start(Math.max(0, at));
  };
}

export interface Ear {
  /** a sound at a moment of the scene, now or a little later */
  hear(h: Heard): void;
  follow(time: number, gust: number, yaw: number, cold: number): void;
  /** all that has been heard between two moments, as 16-bit stereo */
  score(from: number, to: number): Promise<ArrayBuffer>;
  stop(): void;
}
/** It starts at the viewer's first touch, as browsers ask. `keep`: remember everything for a recording */
export function ear(signal: AbortSignal, keep: boolean): Ear {
  let live: { ctx: AudioContext; play: (h: Heard, at: number) => void; air: Wind } | null = null, now = 0;
  const past: Heard[] = [], air: [number, number, number, number][] = [];
  const out = (ctx: BaseAudioContext): AudioNode => { const c = ctx.createDynamicsCompressor(), g = ctx.createGain(), top = ctx.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 3; g.gain.value = 1.55; top.threshold.value = -4; top.knee.value = 2; top.ratio.value = 20; top.attack.value = .001; top.release.value = .08; const last = ctx.createGain(); last.gain.value = .80; c.connect(g).connect(top).connect(last).connect(ctx.destination); return c; };
  if (!keep) {
    const start = (): void => { if (live) return; const ctx = new AudioContext(), to = out(ctx); live = { ctx, play: player(ctx, to), air: wind(ctx, to) }; };
    for (const n of ['pointerdown', 'keydown'] as const) addEventListener(n, start, { signal, once: true });
    document.addEventListener('visibilitychange', () => { void (document.hidden ? live?.ctx.suspend() : live?.ctx.resume()); }, { signal });
  }
  return {
    hear(h) { if (keep) past.push(h); if (live && h.t > now - .25) live.play(h, live.ctx.currentTime + Math.max(0, h.t - now)); },
    follow(time, gust, yaw, cold) { now = time; if (keep) air.push([time, gust, yaw, cold]); live?.air.set(live.ctx.currentTime, gust, yaw, cold); },
    async score(from, to) {
      const ctx = new OfflineAudioContext(2, Math.round((to - from) * RATE), RATE), end = out(ctx), play = player(ctx, end), a = wind(ctx, end);
      air.forEach(([t, g, y, c], i) => { if (i % 6 === 0 && t >= from - 1 && t < to) a.set(Math.max(0, t - from), g, y, c); });
      for (const h of past) if (h.t >= from && h.t < to) play(h, h.t - from);
      const b = await ctx.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), q = new Int16Array(l.length * 2);
      for (let i = 0; i < l.length; i++) { q[i * 2] = Math.max(-1, Math.min(1, l[i]!)) * 32767; q[i * 2 + 1] = Math.max(-1, Math.min(1, r[i]!)) * 32767; }
      return q.buffer;
    },
    stop() { void live?.ctx.close(); live = null; },
  };
}
