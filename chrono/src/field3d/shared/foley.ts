/* foley.ts — the shared kit of recorded sounds: strikes and beds cut out of microphone recordings (docs/audio/foley/, made by
   tools/foley.py, rights in data/research/rights/sounds.json). Nothing is synthesised but the room's answer, which is reckoned from
   the room's size and its walls. Nothing is loaded before wake(), which belongs in a touch of the viewer's.

     const kit = foley({ size: [9.2, 4.3, 8.5], soaks: .12 });
     kit.wake();                                    // in the first click or key
     kit.listen(eye, yaw);                          // every frame: where the ears are, which way they look (yaw 0 looks along −z)
     kit.hit('pot-stone', .6, { x, y, z });         // in the very frame the thing touches; without a place it is at arm's length
     const fire = kit.bed('coals', { x, y, z }); fire(.5);   // a sound that lasts: 0 is silence                               */
export interface Spot { x: number; y: number; z: number }
export type Strike = 'tongs-up' | 'tongs-down' | 'grip' | 'pot-stone' | 'pot-coals' | 'coal' | 'bellows' | 'glass' | 'scrape' | 'scratch' | 'crack' | Duel | River | Station | Cabin | Table | Field;
/** the pack 'duel/': snow under a boot, heavy cloth, a black powder shot */
export type Duel = 'snow' | 'cloth' | 'rustle' | 'breath-in' | 'breath-out' | 'shot';
/** the pack 'river/': a person goes under the water and comes up, breath, a fire on the bank */
export type River = 'plunge' | 'rise' | 'drip' | 'gasp' | 'breath-in' | 'breath-out' | 'breath-woman' | 'spark';
/** the pack 'station/': smithy, well, hooves, doors and gates of a post station */
export type Station = 'anvil' | 'quench' | 'coal-add' | 'hoof-boards' | 'mud-bridle' | 'windlass' | 'bucket' | 'door-shut' | 'door-hut' | 'latch' | 'knock' | 'gate-creak' | 'scratch';
/** the pack 'cabin/': the cabin of the Vostok, all of it stand-ins marked as such */
export type Cabin = 'toggle' | 'click' | 'suit' | 'suit-move' | 'breath-in' | 'breath-out' | 'liftoff' | 'liftoff-cabin';
/** the pack 'table/': Lomonosov's table, ink, liquid, glass, the brass balance, the journal */
export type Table = 'scratch' | 'pour-glass' | 'glass' | 'glass-glass' | 'glass-ring' | 'weight' | 'pans' | 'page';
/** the pack 'field/': the ranks and the reserve at Borodino */
export type Field = 'gun-far' | 'gun-mid' | 'gun-near' | 'ball-roll' | 'ball-hit' | 'snort' | 'hoof' | 'bridle' | 'gear' | 'rustle' | 'step' | 'cough' | 'sigh' | 'drum-beat';
export type Bed = 'coals' | 'coals-near' | 'draught' | 'pour' | 'pour-2' | 'grains' | 'hiss' | 'wind' | 'shore' | 'ripple' | 'splashing' | 'campfire' | 'campfire-2' | 'forge' | 'hooves-mud' | 'bucket-pour' | 'fan' | 'fan-2' | 'watch' | 'watch-2' | 'helmet' | 'roar-cabin' | 'roar-out' | 'bubbles' | 'wheat' | 'march' | 'march-road' | 'drum-roll';
export interface Hall { /** metres: width, height, depth */ size: [number, number, number]; /** the share of sound the walls and the people keep at each touch, 0..1: stone .05, a hall with goods and people .12, hangings .3 */ soaks: number }
interface Kit { strikes: Record<string, { what: string; at: [number, number][] }>; beds: Record<string, { what: string; at: [number, number] }> }

const base = (): string => (typeof window !== 'undefined' && window.__CHRONO_AUDIO) || 'audio/';

/** How a sound at `at` comes to the ear: louder nearer, to its side, and duller and a little softer from behind the head. */
export function heard(at: Spot | undefined, ear: Spot, yaw: number): { loud: number; pan: number; cut: number } {
  if (!at) return { loud: 1, pan: 0, cut: 16000 };
  const x = at.x - ear.x, y = at.y - ear.y, z = at.z - ear.z, r = Math.hypot(x, y, z), flat = Math.hypot(x, z);
  const ahead = flat < .05 ? 1 : (-Math.sin(yaw) * x - Math.cos(yaw) * z) / flat, side = flat < .05 ? 0 : (Math.cos(yaw) * x - Math.sin(yaw) * z) / flat;
  const back = Math.max(0, -ahead) * Math.min(1, flat / .4);
  return { loud: 1 / Math.max(.7, r) * (1 - .3 * back), pan: side * .8 * Math.min(1, flat / .6), cut: 16000 * Math.pow(.17, back) / (1 + r / 40) };
}

/** Seconds in which a sound dies away in the room (Sabine). */
export function dies(h: Hall): number { const [w, y, d] = h.size; return .161 * w * y * d / (2 * (w * y + y * d + w * d) * h.soaks); }

/** The room's answer to a clap, without the clap itself: the first echoes off its walls one by one, then the tail, its brightness going first. */
export function answer(h: Hall, rate: number): [Float32Array, Float32Array] {
  const T = Math.min(3, dies(h)), n = Math.ceil(rate * Math.min(2.4, T * 1.05)), L = new Float32Array(n), R = new Float32Array(n), S = h.size;
  let seed = 1752; const rnd = (): number => { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return seed / 2147483648; };
  const from = [S[0] * .31, S[1] * .26, S[2] * .38], to = [S[0] * .44, S[1] * .37, S[2] * .47];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
    const m = Math.abs(i) + Math.abs(j) + Math.abs(k); if (!m || m > 3) continue;
    const p = [i, j, k].map((c, a) => c * S[a]! + (c % 2 ? S[a]! - from[a]! : from[a]!) - to[a]!), r = Math.hypot(...p), at = r / 343 * rate, a = Math.pow(1 - h.soaks, m / 2) / r;
    const side = p[0]! / r, wide = 1 + m * 5;                    // each touch of rough stone blunts the echo
    for (let q = 0; q < wide * 3; q++) { const c = Math.round(at) + q, e = a * Math.exp(-q / wide) / wide; if (c < n) { L[c]! += e * (1 - .6 * side); R[c]! += e * (1 + .6 * side); } }
  }
  const mean = 4 * S[0] * S[1] * S[2] / (2 * (S[0] * S[1] + S[1] * S[2] + S[0] * S[2])), full = 2.2 * mean / 343 * rate;
  for (const ch of [L, R]) {
    let low = 0; const t60 = (s: number, i: number): number => Math.exp(-6.91 * i / rate / s);
    for (let i = 0; i < n; i++) { const w = rnd(); low += (w - low) * .22; const up = Math.min(1, i / full) ** 2; ch[i]! += up * .021 / mean * (low * 2.2 * t60(T, i) + (w - low) * .8 * t60(T * .48, i)); }
  }
  let e = 0; for (let i = 0; i < n; i++) e += L[i]! ** 2 + R[i]! ** 2; e = Math.sqrt(e / 2) || 1;
  for (let i = 0; i < n; i++) { L[i]! /= e; R[i]! /= e; }
  return [L, R];
}

/** Where the strike really begins in the decoded file: decoders put a few hundredths before it, and a touch must not be late. */
export function onset(d: Float32Array, rate: number, at: number, secs: number): number {
  const a = Math.max(0, Math.floor((at - .05) * rate)), b = Math.min(d.length, Math.floor((at + secs) * rate)); let top = 0;
  for (let i = a; i < b; i++) top = Math.max(top, Math.abs(d[i]!));
  for (let i = a; i < b; i++) if (Math.abs(d[i]!) > top * .05) return Math.max(0, i / rate - .001);
  return at;
}

/** `hall` null is the open air: no echo. `pack` is the folder of the kit: '' the forge, 'duel/' the snow, 'river/' the Baptism, 'station/' the post station, 'cabin/' the Vostok, 'table/' Lomonosov's table, 'field/' the ranks at Borodino. */
export function foley(hall: Hall | null, level = 1, pack = '') {
  let ac: AudioContext | null = null, out: GainNode | null = null, wet: GainNode | null = null, kit: Kit | null = null, one: AudioBuffer | null = null, two: AudioBuffer | null = null;
  let ear: Spot = { x: 0, y: 1.6, z: 0 }, yaw = 0, gone = false, failed = false;
  const starts = new Map<string, number>(), bag = new Map<Strike, number[]>(), last = new Map<Strike, number>();
  const beds: { kind: Bed; at?: Spot; loud: number; gain?: GainNode; cut?: BiquadFilterNode; pan?: StereoPannerNode; send?: GainNode }[] = [];
  const get = async (f: string): Promise<Response> => { const r = await fetch(base() + 'foley/' + pack + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
  const load = async (): Promise<void> => {
    try {
      const [k, a, b] = await Promise.all([get('foley.json').then((r) => r.json() as Promise<Kit>), get('strikes.mp3').then((r) => r.arrayBuffer()), get('beds.mp3').then((r) => r.arrayBuffer())]);
      if (gone || !ac) return;
      const [x, y] = await Promise.all([ac.decodeAudioData(a), ac.decodeAudioData(b)]);
      if (gone) return;
      kit = k; one = x; two = y; beds.forEach(begin);
    } catch (e) { failed = true; console.warn('foley', e); }
  };
  const begin = (b: typeof beds[number]): void => {
    if (!ac || !out || !wet || !two || !kit || b.gain) return;
    const row = kit.beds[b.kind]!.at, s = ac.createBufferSource(); b.gain = ac.createGain(); b.cut = ac.createBiquadFilter(); b.pan = ac.createStereoPanner(); b.send = ac.createGain();
    s.buffer = two; s.loop = true; s.loopStart = row[0]; s.loopEnd = row[0] + row[1]; b.cut.type = 'lowpass'; b.gain.gain.value = 0; b.send.gain.value = 0;
    s.connect(b.cut).connect(b.gain).connect(b.pan).connect(out); s.connect(b.send).connect(wet); s.start(0, row[0] + Math.random() * row[1]);
    place(b, .05);
  };
  const place = (b: typeof beds[number], glide: number): void => {
    if (!ac || !b.gain) return;
    const h = heard(b.at, ear, yaw), t = ac.currentTime;
    b.gain.gain.setTargetAtTime(b.loud * h.loud, t, glide); b.send!.gain.setTargetAtTime(b.loud * .6, t, glide); b.cut!.frequency.setTargetAtTime(h.cut, t, .08); b.pan!.pan.setTargetAtTime(h.pan, t, .08);
  };
  /** every variant once before any comes again, and never the same one twice running */
  const next = (kind: Strike, n: number): number => {
    let b = bag.get(kind); if (!b?.length) { b = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - .5); if (n > 1 && b[0] === last.get(kind)) b.push(b.shift()!); bag.set(kind, b); }
    const i = b.shift()!; last.set(kind, i); return i;
  };
  return {
    /** in the viewer's first touch: opens the sound and only then loads it */
    wake(): void {
      if (gone) return; if (ac) { void ac.resume(); return; }
      try { ac = new AudioContext(); } catch { failed = true; return; }
      out = ac.createGain(); out.gain.value = level; wet = ac.createGain(); wet.gain.value = .4;
      const lid = ac.createDynamicsCompressor(); lid.threshold.value = -12; lid.knee.value = 8; lid.ratio.value = 14; lid.attack.value = .002; lid.release.value = .16;
      if (hall) {
        const room = ac.createConvolver(), [L, R] = answer(hall, ac.sampleRate), b = ac.createBuffer(2, L.length, ac.sampleRate);
        b.getChannelData(0).set(L); b.getChannelData(1).set(R); room.normalize = false; room.buffer = b; wet.connect(room).connect(out);
      }
      /* what the limiter is too slow for: straight up to .55, then bent under .84, so that no click ever tears the loudspeaker */
      const top = ac.createWaveShaper(), curve = new Float32Array(4097);
      for (let i = 0; i < curve.length; i++) { const v = (i / 2048 - 1) * 2, m = Math.abs(v); curve[i] = m < .55 ? v : Math.sign(v) * (.55 + .29 * Math.tanh((m - .55) / .29)); }
      top.curve = curve; const half = ac.createGain(); half.gain.value = .5;           // the curve is drawn for −2..2
      out.connect(lid).connect(half).connect(top).connect(ac.destination);
      void load();
    },
    get ready(): boolean { return !!kit; },
    /** the files did not come: the scene keeps whatever sound it had */
    get failed(): boolean { return failed; },
    get context(): AudioContext | null { return ac; },
    hush(on: boolean): void { void (on ? ac?.suspend() : ac?.resume()); },
    stop(): void { gone = true; void ac?.close(); ac = null; },
    listen(e: Spot, turn: number): void { ear = { x: e.x, y: e.y, z: e.z }; yaw = turn; for (const b of beds) if (b.at && b.loud) place(b, .08); },
    /** a touch: loud 0..1; `weight` over 1 is a smaller, higher thing, under 1 a heavier one. A louder blow is also a brighter one. */
    hit(kind: Strike, loud: number, at?: Spot, weight = 1): void {
      if (!ac || !out || !wet || !one || !kit || ac.state !== 'running' || loud <= 0) return;
      const rows = kit.strikes[kind]!.at, i = next(kind, rows.length), [t0, secs] = rows[i]!, key = kind + i;
      if (!starts.has(key)) starts.set(key, onset(one.getChannelData(0), one.sampleRate, t0, secs));
      const h = heard(at, ear, yaw), s = ac.createBufferSource(), cut = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner(), send = ac.createGain();
      const l = loud * (.86 + Math.random() * .28);
      s.buffer = one; s.playbackRate.value = weight * (.95 + Math.random() * .1); cut.type = 'lowpass'; cut.frequency.value = Math.min(h.cut, 5000 + 14000 * Math.min(1, loud));
      g.gain.value = l * h.loud; pan.pan.value = h.pan; send.gain.value = l;
      s.connect(cut); cut.connect(g).connect(pan).connect(out); cut.connect(send).connect(wet);
      s.start(ac.currentTime, starts.get(key)!, secs + .06);
      s.onended = () => { cut.disconnect(); g.disconnect(); pan.disconnect(); send.disconnect(); };
    },
    /** a sound that lasts; the returned hand turns it, 0 is silence */
    bed(kind: Bed, at?: Spot): (loud: number, glide?: number) => void {
      const b: typeof beds[number] = { kind, at, loud: 0 }; beds.push(b); begin(b);
      return (loud, glide = .1) => { if (b.loud === loud) return; b.loud = loud; place(b, glide); };
    },
  };
}
