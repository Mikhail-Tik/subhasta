import { answer, onset } from '../field3d/shared/foley';
import { NIGHT, lookAt, LOOKS, type Look } from './hours';
import { score, type Pack } from './score';

/* sound.ts — plays the score from any of its moments, to the ear or into a file. The desk stands in a small room; the dream has a wide air round it. */
interface Kit { info: { strikes: Record<string, { at: [number, number][] }>; beds?: Record<string, { at: [number, number] }> }; strikes: AudioBuffer; beds: AudioBuffer }
const base = (): string => (typeof window !== 'undefined' && window.__CHRONO_AUDIO) || 'audio/';

export async function kits(ac: BaseAudioContext): Promise<Record<string, Kit>> {
  const s = score(), need = [...new Set<Pack>([...s.hits.map((h) => h.pack), ...s.beds.map((b) => b.pack)])], get = async (f: string): Promise<Response> => { const r = await fetch(base() + 'foley/' + f); if (!r.ok) throw new Error(f); return r; };
  return Object.fromEntries(await Promise.all(need.map(async (p) => { const [info, a, b] = await Promise.all([get(p + 'foley.json').then((r) => r.json() as Promise<Kit['info']>), get(p + 'strikes.mp3').then((r) => r.arrayBuffer()), get(p + 'beds.mp3').then((r) => r.arrayBuffer())]); return [p, { info, strikes: await ac.decodeAudioData(a), beds: await ac.decodeAudioData(b) }] as const; })));
}

/** all that sounds from the moment `from` on, laid on the context's clock at `when` */
export function lay(ac: BaseAudioContext, to: AudioNode, k: Record<string, Kit>, from: number, when: number): void {
  const { hits, beds } = score(), look: Look = { ...LOOKS[0]! }, ear = (t: number): Look => lookAt(t, look), clock = (t: number): number => when + t - from;
  const room = (size: [number, number, number], soaks: number, loud: number): AudioNode => { const c = ac.createConvolver(), [L, R] = answer({ size, soaks }, ac.sampleRate), b = ac.createBuffer(2, L.length, ac.sampleRate); b.getChannelData(0).set(L); b.getChannelData(1).set(R); c.normalize = false; c.buffer = b; const g = ac.createGain(); g.gain.value = loud; c.connect(g).connect(to); return c; };
  const study = room([5.2, 3.6, 6.4], .30, .30), wide = room([34, 16, 40], .34, .55);
  const where = (t: number, x?: number, z?: number): { loud: number; pan: number } => { if (x === undefined) return { loud: 1, pan: 0 }; const e = ear(t), dx = x - e.x, dz = (z ?? 0) - e.z, r = Math.hypot(dx, dz, e.y); return { loud: 1 / (1 + Math.max(0, r - 2.4) * .20), pan: Math.max(-.8, Math.min(.8, dx / Math.max(1.6, r) * 1.1)) }; };
  for (const h of hits) {
    if (h.t < from - .01) continue; const kit = k[h.pack]!, row = kit.info.strikes[h.kind]!.at, [a, d] = row[h.n % row.length]!, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(), w = ac.createGain(), rate = h.rate ?? 1;
    const w0 = where(h.t, h.x, h.z), t = clock(h.t), begin = onset(kit.strikes.getChannelData(0), kit.strikes.sampleRate, a, d), secs = Math.min(h.long ?? 99, d / rate), l = h.loud * w0.loud;
    s.buffer = kit.strikes; s.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = h.cut ?? 14000; p.pan.value = w0.pan; w.gain.value = h.t < NIGHT.shut ? .5 : .6;
    g.gain.setValueAtTime(h.soft ? 0 : l, t); if (h.soft) g.gain.linearRampToValueAtTime(l, t + h.soft); g.gain.setValueAtTime(l, Math.max(t + (h.soft ?? 0) + .001, t + secs - .12)); g.gain.linearRampToValueAtTime(0, t + secs + .02);
    s.connect(f).connect(g).connect(p).connect(to); g.connect(w).connect(h.t < NIGHT.shut ? study : wide); s.start(t, begin, secs * rate + .06);
  }
  for (const b of beds) {
    const kit = k[b.pack]!, [a, d] = kit.info.beds![b.kind]!.at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(), w = ac.createGain(), start = Math.max(from, b.level[0]![0]); if (from >= b.level[b.level.length - 1]![0]) continue;
    s.buffer = kit.beds; s.loop = true; s.loopStart = a; s.loopEnd = a + d; s.playbackRate.value = b.rate ?? 1; f.type = 'lowpass'; f.frequency.value = b.cut ?? 14000; w.gain.value = .5;
    const now = (t: number): number => { let i = 0; while (i < b.level.length - 1 && b.level[i + 1]![0] <= t) i++; const x = b.level[i]!, y = b.level[i + 1] ?? x; return y === x || t <= x[0] ? x[1] : x[1] + (y[1] - x[1]) * (t - x[0]) / (y[0] - x[0]); };
    g.gain.setValueAtTime(now(start) * where(start, b.x, b.z).loud, clock(start)); p.pan.setValueAtTime(where(start, b.x, b.z).pan, clock(start));
    for (let t = start + .1; t < NIGHT.end + .1; t += .1) { const q = where(t, b.x, b.z); g.gain.linearRampToValueAtTime(now(t) * q.loud, clock(t)); p.pan.linearRampToValueAtTime(q.pan, clock(t)); }
    s.connect(f).connect(g).connect(p).connect(to); g.connect(w).connect(start < NIGHT.shut ? study : wide); s.start(clock(start), a + (start * .37) % d); s.stop(clock(NIGHT.end + 4));
  }
}

/** opens in the viewer's first touch and falls in with the picture */
export function sound() {
  let ac: AudioContext | null = null, gone = false;
  return {
    async wake(now: () => number): Promise<void> { if (ac || gone) return; ac = new AudioContext(); const lid = ac.createDynamicsCompressor(); lid.threshold.value = -10; lid.ratio.value = 8; lid.connect(ac.destination); try { const k = await kits(ac); if (!gone) lay(ac, lid, k, now() + .05, ac.currentTime + .05); } catch (e) { console.warn('dream sound', e); } },
    stop(): void { gone = true; void ac?.close(); },
  };
}
/** the whole of it as two channels of 48 kHz */
export async function rendered(secs: number): Promise<AudioBuffer> { const ac = new OfflineAudioContext(2, Math.ceil(secs * 48000), 48000), k = await kits(ac); lay(ac, ac.destination, k, 0, 0); return ac.startRendering(); }
