/* duelsound.ts — what is heard at the Commandant's dacha, out of recordings (docs/audio/foley/duel/, see chrono/SOUND.md). It takes the
   place of duel/sound.ts without a change in the scene:
     import { duelEar as ear } from '../field3d/shared/duelsound';
   A step, the coat, a breath and the wind are recordings of those very things. What has no recording is silent: the button (its
   call is taken and nothing is played) and the boot drawn out of the snow (a recorded step already holds its own end). */
import { onset } from './foley';
export type Voice = 'stamp' | 'tread' | 'pull' | 'cloth' | 'button' | 'out' | 'in' | 'fall';
export interface Heard { t: number; voice: Voice; loud: number; pan: number; rate: number; low?: number }
export interface Ear {
  hear(h: Heard): void; follow(time: number, gust: number, yaw: number, cold: number): void;
  /** all that has been heard between two moments, as 16-bit stereo at 44100 */
  score(from: number, to: number): Promise<ArrayBuffer>; stop(): void;
}
type Rows = [number, number][];
interface Pack { strikes: Record<string, { at: Rows }>; beds: { wind: { at: [number, number] } } }
interface Loaded { kit: Pack; one: AudioBuffer; two: AudioBuffer; from: Map<string, number> }
const RATE = 44100, base = (): string => (typeof window !== 'undefined' && window.__CHRONO_AUDIO) || 'audio/';

/** which recording answers a call of the scene: its kind, how fast, how loud; null when nothing was recorded for it */
export function recorded(h: Heard): { kind: string; rate: number; loud: number } | null {
  switch (h.voice) {
    case 'tread': return { kind: 'snow', rate: h.rate, loud: h.loud };
    case 'stamp': return { kind: 'snow', rate: h.rate * .88, loud: h.loud * 1.1 };           // deep snow under the whole weight: lower
    case 'cloth': return h.loud >= .45 && h.rate < .75 ? { kind: 'cloth', rate: 1, loud: h.loud } : { kind: 'rustle', rate: .9 + h.rate * .12, loud: h.loud * 1.1 };
    case 'fall': return { kind: 'cloth', rate: .8, loud: h.loud * .7 };                              // a coat laid on snow, not a door
    case 'in': return { kind: 'breath-in', rate: h.rate, loud: h.loud * .8 };
    case 'out': return { kind: 'breath-out', rate: h.rate, loud: h.loud * .8 };
    default: return null;
  }
}

async function load(ctx: BaseAudioContext): Promise<Loaded> {
  const get = async (f: string): Promise<Response> => { const r = await fetch(base() + 'foley/duel/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
  const [kit, a, b] = await Promise.all([get('foley.json').then((r) => r.json() as Promise<Pack>), get('strikes.mp3').then((r) => r.arrayBuffer()), get('beds.mp3').then((r) => r.arrayBuffer())]);
  const [one, two] = await Promise.all([ctx.decodeAudioData(a), ctx.decodeAudioData(b)]), from = new Map<string, number>(), d = one.getChannelData(0);
  for (const [k, v] of Object.entries(kit.strikes)) v.at.forEach(([t, s], i) => from.set(k + i, k === 'rustle' || k.startsWith('breath') ? t : onset(d, one.sampleRate, t, s)));
  return { kit, one, two, from };
}

/** the way out: a gentle hand on the loud end, then a wall under full scale */
function way(ctx: BaseAudioContext): AudioNode {
  const g = ctx.createGain(), lid = ctx.createDynamicsCompressor(), top = ctx.createWaveShaper(), half = ctx.createGain(), curve = new Float32Array(4097);
  g.gain.value = 1.9; lid.threshold.value = -12; lid.knee.value = 8; lid.ratio.value = 14; lid.attack.value = .002; lid.release.value = .16; half.gain.value = .5;
  for (let i = 0; i < curve.length; i++) { const v = (i / 2048 - 1) * 2, m = Math.abs(v); curve[i] = m < .55 ? v : Math.sign(v) * (.55 + .29 * Math.tanh((m - .55) / .29)); }
  top.curve = curve; g.connect(lid).connect(half).connect(top).connect(ctx.destination); return g;
}

/** one recording after another, every one before any comes again */
export function turns(): (kind: string, n: number) => number {
  const bag = new Map<string, number[]>(), last = new Map<string, number>(); let seed = 27011837;
  const rnd = (): number => { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return (seed >>> 0) / 4294967296; };
  return (kind, n) => {
    let b = bag.get(kind);
    if (!b?.length) { b = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } if (n > 1 && b[0] === last.get(kind)) b.push(b.shift()!); bag.set(kind, b); }
    const i = b.shift()!; last.set(kind, i); return i;
  };
}

function player(ctx: BaseAudioContext, to: AudioNode, l: Loaded): (h: Heard, at: number) => void {
  const turn = turns();
  return (h, at) => {
    const r = recorded(h); if (!r || r.loud <= 0) return;
    const rows = l.kit.strikes[r.kind]!.at, i = turn(r.kind, rows.length), s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), cut = ctx.createBiquadFilter();
    s.buffer = l.one; s.playbackRate.value = r.rate; g.gain.value = r.loud; p.pan.value = Math.max(-1, Math.min(1, h.pan)); cut.type = 'lowpass'; cut.frequency.value = Math.min(h.low ?? 16000, 6000 + 12000 * Math.min(1, r.loud));
    s.connect(cut).connect(g).connect(p).connect(to); s.start(Math.max(0, at), l.from.get(r.kind + i)!, rows[i]![1] + .04);
  };
}

/** one field recording of a blizzard, louder with the gust and with the coat off, from ahead and to the left */
function wind(ctx: BaseAudioContext, to: AudioNode, l: Loaded, off = Math.random()): (t: number, gust: number, yaw: number, cold: number) => void {
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), [a, d] = l.kit.beds.wind.at;
  s.buffer = l.two; s.loop = true; s.loopStart = a; s.loopEnd = a + d; g.gain.value = 0; s.connect(g).connect(p).connect(to); s.start(0, a + off * d);
  return (t, gust, yaw, cold) => { g.gain.setTargetAtTime((.10 + .42 * gust * gust) * .85 * (1 + .4 * cold), t, .45); p.pan.setTargetAtTime(-.35 * Math.cos(yaw - .6), t, .2); };
}

interface Live { ctx: AudioContext; play?: (h: Heard, at: number) => void; air?: ReturnType<typeof wind> }
export function duelEar(signal: AbortSignal, keep: boolean): Ear {
  let live = null as Live | null, now = 0;
  const past: Heard[] = [], air: [number, number, number, number][] = [];
  if (!keep) {
    const start = (): void => {
      if (live) return; const ctx = new AudioContext(), me: Live = { ctx }; live = me;
      load(ctx).then((l) => { if (live !== me) return; const to = way(ctx); me.play = player(ctx, to, l); me.air = wind(ctx, to, l); }).catch((e: unknown) => console.warn('duel sound', e));
    };
    for (const n of ['pointerdown', 'keydown'] as const) addEventListener(n, start, { signal, once: true });
    document.addEventListener('visibilitychange', () => { void (document.hidden ? live?.ctx.suspend() : live?.ctx.resume()); }, { signal });
  }
  return {
    hear(h) { if (keep) past.push(h); if (live?.play && h.t > now - .25) live.play(h, live.ctx.currentTime + Math.max(0, h.t - now)); },
    follow(time, gust, yaw, cold) { now = time; if (keep) air.push([time, gust, yaw, cold]); live?.air?.(live.ctx.currentTime, gust, yaw, cold); },
    async score(from, to) {
      const ctx = new OfflineAudioContext(2, Math.round((to - from) * RATE), RATE), l = await load(ctx), end = way(ctx), play = player(ctx, end, l), a = wind(ctx, end, l, .1);
      air.forEach(([t, g, y, c], i) => { if (i % 6 === 0 && t >= from - 1 && t < to) a(Math.max(0, t - from), g, y, c); });
      for (const h of past) if (h.t >= from && h.t < to) play(h, h.t - from);
      const b = await ctx.startRendering(), x = b.getChannelData(0), y = b.getChannelData(1), q = new Int16Array(x.length * 2);
      for (let i = 0; i < x.length; i++) { q[i * 2] = Math.max(-1, Math.min(1, x[i]!)) * 32767; q[i * 2 + 1] = Math.max(-1, Math.min(1, y[i]!)) * 32767; }
      return q.buffer;
    },
    stop() { void live?.ctx.close(); live = null; },
  };
}
