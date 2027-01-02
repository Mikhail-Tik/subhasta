import { onset } from '../../field3d/shared/foley';

/* What is heard in the sleigh, all of it out of recordings of real things (chrono/SOUND.md): hooves are the snow under a boot, slower and
   heavier, and hooves on boards where the bridge is; the runners are the same snow, ground very small. Nobody has yet recorded runners. */
type Pack = 'duel' | 'station' | 'sleigh';
export interface Heard { t: number; pack: Pack; kind: string; loud: number; pan: number; rate: number; low?: number; long?: number }
interface Kit { strikes: Record<string, { at: [number, number][] }>; beds: Record<string, { at: [number, number] }> }
interface Loaded { kit: Record<Pack, Kit>; one: Record<Pack, AudioBuffer>; wind: AudioBuffer; town: AudioBuffer; from: Map<string, number> }
const RATE = 44100, base = (): string => (typeof window !== 'undefined' && window.__CHRONO_AUDIO) || 'audio/';

async function load(ctx: BaseAudioContext): Promise<Loaded> {
  const get = async (f: string): Promise<Response> => { const r = await fetch(`${base()}foley/${f}`); if (!r.ok) throw new Error(`${f} ${r.status}`); return r; }, sound = (f: string): Promise<AudioBuffer> => get(f).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)), kit = (p: Pack): Promise<Kit> => get(`${p}/foley.json`).then((r) => r.json() as Promise<Kit>);
  const [a, b, k2, c, d, e, w, town] = await Promise.all([kit('duel'), kit('station'), kit('sleigh'), sound('duel/strikes.mp3'), sound('station/strikes.mp3'), sound('sleigh/strikes.mp3'), sound('duel/beds.mp3'), sound('sleigh/beds.mp3')]), from = new Map<string, number>(), out: Loaded = { kit: { duel: a, station: b, sleigh: k2 }, one: { duel: c, station: d, sleigh: e }, wind: w, town, from };
  for (const p of ['duel', 'station', 'sleigh'] as const) for (const k of ['horse-snort', 'snow', 'cloth', 'rustle', 'breath-in', 'breath-out', 'hoof-boards', 'mud-bridle']) out.kit[p].strikes[k]?.at.forEach(([t, s], i) => from.set(p + k + i, k === 'snow' || k === 'cloth' || k === 'hoof-boards' ? onset(out.one[p].getChannelData(0), out.one[p].sampleRate, t, s) : t));
  return out;
}
/** the loud end is held gently, and nothing goes over the edge */
function way(ctx: BaseAudioContext): AudioNode {
  const g = ctx.createGain(), lid = ctx.createDynamicsCompressor(), top = ctx.createWaveShaper(), curve = new Float32Array(4097);
  g.gain.value = 3.1; lid.threshold.value = -14; lid.knee.value = 10; lid.ratio.value = 6; lid.attack.value = .003; lid.release.value = .18;
  for (let i = 0; i < curve.length; i++) { const v = i / 2048 - 1, m = Math.abs(v); curve[i] = m < .5 ? v : Math.sign(v) * (.5 + .33 * Math.tanh((m - .5) / .33)); }
  top.curve = curve; g.connect(lid).connect(top).connect(ctx.destination); return g;
}
function player(ctx: BaseAudioContext, to: AudioNode, l: Loaded): (h: Heard, at: number) => void {
  const turn = new Map<string, number>();
  return (h, at) => {
    const rows = l.kit[h.pack].strikes[h.kind]?.at; if (!rows || h.loud <= 0) return; const n = turn.get(h.kind) ?? 0; turn.set(h.kind, n + 1); const i = (n * 5 + Math.floor(n / rows.length)) % rows.length;
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), cut = ctx.createBiquadFilter(), long = Math.min(h.long ?? 9, rows[i]![1] / h.rate);
    s.buffer = l.one[h.pack]; s.playbackRate.value = h.rate; p.pan.value = Math.max(-1, Math.min(1, h.pan)); cut.type = 'lowpass'; cut.frequency.value = h.low ?? 14000; at = Math.max(0, at);
    if (h.long) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(h.loud, at + long * .45); g.gain.linearRampToValueAtTime(0, at + long); } else g.gain.value = h.loud;
    s.connect(cut).connect(g).connect(p).connect(to); s.start(at, l.from.get(h.pack + h.kind + i)! + (h.long ? .05 + (n * .037) % .12 : 0), long * h.rate + .04);
  };
}
/** a sound that lasts: the wind; or the town across the river, voices and steps with no motor among them */
function lasting(ctx: BaseAudioContext, to: AudioNode, l: Loaded, off: number, what: 'wind' | 'town' = 'wind'): (at: number, much: number, pan: number) => void {
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), [a, d] = (what === 'wind' ? l.kit.duel.beds.wind : l.kit.sleigh.beds.town)!.at; s.buffer = what === 'wind' ? l.wind : l.town; s.loop = true; s.loopStart = a; s.loopEnd = a + d; g.gain.value = 0; s.connect(g).connect(p).connect(to); s.start(0, a + off * d);
  return (at, much, pan) => { g.gain.setTargetAtTime(much, at, .4); p.pan.setTargetAtTime(pan, at, .3); };
}
interface Live { ctx: AudioContext; play?: (h: Heard, at: number) => void; air?: ReturnType<typeof lasting>; town?: ReturnType<typeof lasting> }
export function rideEar(signal: AbortSignal, keep: boolean) {
  let live = null as Live | null, now = 0; const past: Heard[] = [], air: [number, number, number, number][] = [];
  if (!keep) {
    const start = (): void => { if (live) return; const ctx = new AudioContext(), me: Live = { ctx }; live = me; load(ctx).then((l) => { if (live !== me) return; const to = way(ctx); me.play = player(ctx, to, l); me.air = lasting(ctx, to, l, Math.random()); me.town = lasting(ctx, to, l, Math.random(), 'town'); }).catch((e: unknown) => console.warn('sleigh sound', e)); };
    for (const n of ['pointerdown', 'keydown'] as const) addEventListener(n, start, { signal, once: true });
    document.addEventListener('visibilitychange', () => { void (document.hidden ? live?.ctx.suspend() : live?.ctx.resume()); }, { signal });
  }
  return {
    hear(h: Heard): void { if (keep) past.push(h); if (live?.play && h.t > now - .25) live.play(h, live.ctx.currentTime + Math.max(0, h.t - now)); },
    /** the wind and where it blows from; how much of the town is heard */ follow(t: number, much: number, pan: number, town = 0): void { now = t; if (keep) air.push([t, much, pan, town]); live?.air?.(live.ctx.currentTime, much, pan); live?.town?.(live.ctx.currentTime, town, .35); },
    async score(from: number, to: number): Promise<ArrayBuffer> {
      const ctx = new OfflineAudioContext(2, Math.round((to - from) * RATE), RATE), l = await load(ctx), end = way(ctx), play = player(ctx, end, l), a = lasting(ctx, end, l, .1), c = lasting(ctx, end, l, .2, 'town');
      air.forEach(([t, m, p, q], i) => { if (i % 6 === 0 && t >= from - 1 && t < to) { a(Math.max(0, t - from), m, p); c(Math.max(0, t - from), q, .35); } }); for (const h of past) if (h.t >= from && h.t < to) play(h, h.t - from);
      const b = await ctx.startRendering(), x = b.getChannelData(0), y = b.getChannelData(1), q = new Int16Array(x.length * 2); for (let i = 0; i < x.length; i++) { q[i * 2] = x[i]! * 32767; q[i * 2 + 1] = y[i]! * 32767; } return q.buffer;
    },
    stop(): void { void live?.ctx.close(); live = null; },
  };
}
