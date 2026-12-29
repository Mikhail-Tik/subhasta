/* field3d/ranksound.ts — BOARD F-44: what a private hears where he stands in the ranks.

   A reconstruction, and synthesised: there is no recording of 1812, and none is imitated. What sounds is what the picture shows at
   that second — the guns of the batteries (each gun at its own moment within the battery's shot, as crowd.ts flashes it, later by
   the distance at the speed of sound, duller and lower the farther off), the steps of the non-commissioned officer as he walks
   before the front, the shifting of the men at the elbow (cloth, a buckle, a musket's ring), the horses of the limbers, the wind.
   No voice is made by a machine: what the men say stays written, and a cough is a voice too (chrono/SOUND.md; the author, 25 Dec
   2026, on synthetic voices).

   Everything is a function of the scene's seconds: the same second gives the same sounds. The events are reckoned apart from the
   sounding of them, so that a stretch of the scene can be rendered to a file without a loudspeaker (`render`) — a recording of the
   scene carries the same sound the page plays. Nothing is read or made until «Звук» is on.

   The same serves one who stands by a small scene of the field (field3d/vignettes.ts `sounds`): its men and its team horses where they
   stand, the steps of whoever of them walks, a spent ball rolling in over the grass, the guns far off.

   Recorded sounds (BOARD V-10, docs/audio/foley/field: the sounds lane's set for these scenes; each is named there as the thing itself or
   as a stand-in for it — chrono/SOUND.md). Once «Звук» is on, the set is read, and from then every sound that has a recording is the
   recording: which take of it, and its pitch, by the sound's own number, so the same second still gives the same sound. A sound the set has
   no recording for (a musket of a volley) stays reckoned, as all of them do until the set has come or if it does not come. */
import * as THREE from 'three';

export type SoundKind = 'gun' | 'step' | 'rustle' | 'clink' | 'snort' | 'stamp' | 'roll' | 'musket' | 'drum';
/** One sound: when (the scene's seconds) it is made, how late it is heard, how far off (m) and from which side (−1 left … 1 right). */
export interface SoundEvent { kind: SoundKind; at: number; late: number; far: number; pan: number; seed: number; /** how hard (a rolling ball: by its speed), 0…1; 1 if none */ level?: number; /** a horse's (the ring of its harness, not of a soldier's iron) */ horse?: true }
/** A battery as the army has it this frame. */
export interface Battery { row: number; guns: number; x: number; z: number; volley: number | undefined; firing: boolean }

/** m/s, in the air of a late-summer morning */
export const SOUND_SPEED = 340;
/** how far (m) a gun is still heard, and how many shots may sound at once */
export const GUN_HEARD = 1400, VOICES = 28;
const frac = (x: number): number => x - Math.floor(x);
/** the shader's own number for a gun's moment within its battery's shot (crowd.ts `hash11`), and the three seconds it spreads them over */
export const hash11 = (p: number): number => { let q = frac(p * 0.1031); q *= q + 33.33; q *= q + q; return frac(q); };
export const GUN_SPREAD = 3;
const own = (n: number, salt: number): number => frac(Math.sin(n * 127.1 + salt * 311.7) * 43758.5453);

/** The shots of a battery's volley begun at second `volley` (the field's seconds): each gun at its own moment. `seedOf`: crowd.ts. */
export function shotsOf(b: Battery, seedOf: (row: number, man: number) => number): number[] {
  if (b.volley === undefined || !b.firing) return [];
  return Array.from({ length: b.guns }, (_, m) => b.volley! + hash11(seedOf(b.row, m) * 2.3) * GUN_SPREAD);
}
/** The small sounds of the men at the elbow between two of the scene's seconds: each half-second has its chance, the same every time. */
export function shifting(t0: number, t1: number): SoundEvent[] {
  const out: SoundEvent[] = [];
  for (let k = Math.floor(t0 * 2); k <= Math.floor(t1 * 2); k++) {
    const at = (k + own(k, 1)) / 2;
    if (at < t0 || at >= t1 || k < 0) continue;
    const dice = own(k, 2), pan = own(k, 3) * 2 - 1, far = 0.6 + 1.6 * own(k, 4);
    if (dice < 0.17) out.push({ kind: 'rustle', at, late: 0, far, pan, seed: k });
    else if (dice < 0.235) out.push({ kind: 'clink', at, late: 0, far, pan, seed: k });
    else if (dice > 0.985) out.push({ kind: 'snort', at, late: 0, far: 5 + 6 * own(k, 5), pan: own(k, 6) * 1.4 - 0.7, seed: k });
  }
  return out;
}
/** F-44: the small sounds of a scene one stands by, between two of its seconds: each half-second has its chance, and the sound comes from where a man
 *  or a horse of it stands — cloth and a buckle from a man; a blow of breath, a hoof put down, the ring of a trace chain from a horse. The same every time. */
export function stirring(t0: number, t1: number, spots: readonly { x: number; z: number; kind: 'man' | 'horse' }[], side: (x: number, z: number) => { far: number; pan: number }): SoundEvent[] {
  const out: SoundEvent[] = [];
  if (!spots.length) return out;
  for (let k = Math.floor(t0 * 2); k <= Math.floor(t1 * 2); k++) {
    const at = (k + own(k, 11)) / 2;
    if (at < t0 || at >= t1 || k < 0) continue;
    const who = spots[Math.floor(own(k, 12) * spots.length)]!, dice = own(k, 13), { far, pan } = side(who.x, who.z);
    if (far > 45) continue;
    const kind: SoundKind | null = who.kind === 'horse' ? (dice < 0.2 ? 'snort' : dice < 0.48 ? 'stamp' : dice < 0.62 ? 'clink' : null) : dice < 0.3 ? 'rustle' : dice < 0.38 ? 'clink' : null;
    if (kind) out.push({ kind, at, late: far / SOUND_SPEED, far, pan, seed: k, ...(who.kind === 'horse' ? { horse: true as const } : {}) });
  }
  return out;
}
/* ── the recorded set ── */
/** the set's table: each sound's takes in the one file of strikes, each lasting sound's stretch in the file of beds — [from, seconds] */
export interface Kit { strikes: Record<string, { at: [number, number][] }>; beds: Record<string, { at: [number, number] }> }
/** the set as it is read: the table and the two files, not yet decoded (a recording to a file decodes them for itself) */
export interface RawKit { kit: Kit; strikes: ArrayBuffer; beds: ArrayBuffer }
interface Recorded { kit: Kit; strikes: AudioBuffer; beds: AudioBuffer }
/** where the field's set lies under the page's audio folder */
export const FIELD_KIT = 'foley/field/';
/** Which recording a sound is given, and how loud beside the recording's own level, how much duller for the distance (a low-pass, Hz) — null: the
 *  set has none, the sound stays reckoned. A gun is one of three recordings by how far it is: they were recorded near, at some hundreds of paces and
 *  far off, so the distance is in the recording and only its remainder is in the gain. */
export function clipOf(e: Pick<SoundEvent, 'kind' | 'far' | 'level' | 'horse'>): { clip: string; gain: number; cut: number } | null {
  const near = loudAt(e.far, 1.5), v = e.level ?? 1;
  switch (e.kind) {
    case 'gun': return e.far > 700 ? { clip: 'gun-far', gain: 0.9 * Math.min(1, 1100 / e.far) ** 0.6, cut: 2600 } : e.far > 150 ? { clip: 'gun-mid', gain: Math.min(1.25, (330 / e.far) ** 0.5), cut: 6000 } : { clip: 'gun-near', gain: 1.25 * loudAt(e.far, 30) ** 0.5, cut: 16000 };
    case 'step': return { clip: 'step', gain: 0.9 * near, cut: 9000 };
    case 'rustle': return { clip: 'rustle', gain: 0.55 * near, cut: 9000 };
    case 'clink': return e.horse ? { clip: 'bridle', gain: 0.8 * loudAt(e.far, 4), cut: 10000 } : { clip: 'gear', gain: 0.6 * near, cut: 12000 };
    case 'snort': return { clip: 'snort', gain: 1.1 * loudAt(e.far, 4), cut: 9000 };
    case 'stamp': return { clip: 'hoof', gain: 1.1 * loudAt(e.far, 4), cut: 7000 };
    case 'roll': return { clip: 'ball-roll', gain: 0.9 * loudAt(e.far, 3) * (0.35 + 0.65 * v), cut: 5000 };
    case 'drum': return { clip: 'drum-beat', gain: 0.9 * loudAt(e.far, 6) * v, cut: 12000 };
    default: return null;
  }
}
/** which take of a recording a sound is given (by the sound's own number: the same sound, the same take), and its pitch beside the recording's */
export const takeOf = (seed: number, takes: number): { take: number; rate: number } => ({ take: Math.floor(own(seed, 31) * takes) % Math.max(1, takes), rate: 0.96 + 0.08 * own(seed, 33) });
/** how loud the whole is set, before the limiter and after it: the scenes are to stand near −16 LUFS, their peaks under −1 dB (chrono/SOUND.md;
 *  measured on the count's first order with the recorded set: −16 LUFS) */
export const MASTER = 1.4, AFTER = 0.78;
/** how loud a thing `far` metres off is beside the same thing at `near` metres: the inverse of the distance, never over one */
export const loudAt = (far: number, near: number): number => Math.min(1, near / Math.max(near, far));

/* ── the voices: each a few noise bursts and tones with their own rise and fall ── */
function noiseOf(ctx: BaseAudioContext): AudioBuffer {
  const b = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate), w = b.getChannelData(0);
  let seed = 1812;
  for (let i = 0; i < w.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; w[i] = seed / 2147483648; }
  return b;
}
interface Rig { ctx: BaseAudioContext; out: AudioNode; noise: AudioBuffer; rec?: Recorded | null }
/** a recording sounded at the context's second `when` */
function play(r: Rig, rec: Recorded, e: SoundEvent, q: { clip: string; gain: number; cut: number }, when: number): boolean {
  const takes = rec.kit.strikes[q.clip]?.at;
  if (!takes?.length) return false;
  const { take, rate } = takeOf(e.seed, takes.length), [from, secs] = takes[take]!;
  const src = r.ctx.createBufferSource(), f = r.ctx.createBiquadFilter(), g = r.ctx.createGain(), p = r.ctx.createStereoPanner();
  src.buffer = rec.strikes; src.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = q.cut; g.gain.value = q.gain; p.pan.value = Math.max(-1, Math.min(1, e.pan));
  src.connect(f).connect(g).connect(p).connect(r.out);
  src.start(when, from, secs);
  return true;
}
function burst(r: Rig, when: number, o: { type: BiquadFilterType; freq: number; q?: number; gain: number; rise: number; fall: number; pan: number; from?: number; sweep?: number }): void {
  const src = r.ctx.createBufferSource(), f = r.ctx.createBiquadFilter(), g = r.ctx.createGain(), p = r.ctx.createStereoPanner();
  src.buffer = r.noise; src.loop = true;
  f.type = o.type; f.frequency.setValueAtTime(o.freq, when); if (o.sweep) f.frequency.exponentialRampToValueAtTime(o.sweep, when + o.rise + o.fall); if (o.q) f.Q.value = o.q;
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(o.gain, when + o.rise); g.gain.exponentialRampToValueAtTime(0.0001, when + o.rise + o.fall);
  p.pan.value = Math.max(-1, Math.min(1, o.pan));
  src.connect(f).connect(g).connect(p).connect(r.out);
  src.start(when, o.from ?? 0); src.stop(when + o.rise + o.fall + 0.05);
}
function tone(r: Rig, when: number, o: { from: number; to: number; gain: number; rise: number; fall: number; pan: number }): void {
  const osc = r.ctx.createOscillator(), g = r.ctx.createGain(), p = r.ctx.createStereoPanner();
  osc.frequency.setValueAtTime(o.from, when); osc.frequency.exponentialRampToValueAtTime(o.to, when + o.rise + o.fall);
  g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(o.gain, when + o.rise); g.gain.exponentialRampToValueAtTime(0.0001, when + o.rise + o.fall);
  p.pan.value = Math.max(-1, Math.min(1, o.pan));
  osc.connect(g).connect(p).connect(r.out);
  osc.start(when); osc.stop(when + o.rise + o.fall + 0.05);
}
/** One event sounded at the context's second `when`. */
export function sound(r: Rig, e: SoundEvent, when: number): void {
  /* the recording, where the set has one and has come */
  const q = r.rec ? clipOf(e) : null;
  if (q && play(r, r.rec!, e, q, when)) return;
  const k = own(e.seed, 9);
  if (e.kind === 'gun') {
    /* near: a crack, the blow of the charge, a low thump, and the roll of it over the field after; far: the highs are lost in the air, the roll is left */
    /* (to the ear a gun ten times farther is not ten times fainter: the loudness falls by a gentler law than the pressure) */
    const g = loudAt(e.far, 12) ** 0.6, air = Math.min(1, e.far / 500), from = k * 1.7;
    if (air < 0.9) burst(r, when, { type: 'bandpass', freq: 1500 - 700 * air, q: 0.7, gain: 0.85 * g * (1 - air), rise: 0.002, fall: 0.11, pan: e.pan, from });
    burst(r, when, { type: 'lowpass', freq: 900 - 620 * air, gain: 0.95 * g, rise: 0.004 + 0.02 * air, fall: 0.8 + 0.5 * air, pan: e.pan * (1 - 0.4 * air), from: from + 0.3, sweep: 120 });
    /* the boom a small loudspeaker can still give */
    burst(r, when, { type: 'bandpass', freq: 430 - 150 * air, q: 0.8, gain: 0.7 * g, rise: 0.004 + 0.02 * air, fall: 0.45 + 0.35 * air, pan: e.pan * (1 - 0.4 * air), from: from + 0.6 });
    tone(r, when, { from: 105 - 35 * air, to: 36, gain: 0.8 * g, rise: 0.004 + 0.015 * air, fall: 0.55, pan: e.pan * 0.5 });
    burst(r, when + 0.32, { type: 'lowpass', freq: 230, gain: 0.26 * Math.sqrt(g), rise: 0.22, fall: 2.3, pan: -e.pan * 0.3, from: from + 0.9 });
    return;
  }
  const g = loudAt(e.far, 1.2);
  if (e.kind === 'step') {
    /* a boot on trodden earth: a soft blow and the scuff of it */
    burst(r, when, { type: 'lowpass', freq: 260 + 80 * k, gain: 0.5 * g, rise: 0.004, fall: 0.085, pan: e.pan, from: k });
    burst(r, when + 0.012, { type: 'bandpass', freq: 1700 + 500 * k, q: 1.2, gain: 0.1 * g, rise: 0.006, fall: 0.05, pan: e.pan, from: k + 0.5 });
  } else if (e.kind === 'rustle') {
    /* cloth and leather as a man shifts his weight */
    burst(r, when, { type: 'highpass', freq: 2400 + 1400 * k, gain: 0.13 * g, rise: 0.04 + 0.05 * k, fall: 0.16 + 0.2 * k, pan: e.pan, from: k * 1.5 });
  } else if (e.kind === 'clink') {
    /* a buckle, a sling swivel, a bayonet's socket: two or three thin partials that die at once */
    for (const [f, a] of [[2150 + 500 * k, 1], [3470 + 700 * k, 0.6], [5300 + 900 * k, 0.35]] as const) tone(r, when + 0.004 * a, { from: f, to: f * 0.995, gain: 0.05 * a * g, rise: 0.001, fall: 0.07 + 0.05 * a, pan: e.pan });
  } else if (e.kind === 'stamp') {
    /* a horse puts a hoof down on trodden earth: a dull blow, and the harness answers */
    burst(r, when, { type: 'lowpass', freq: 170 + 60 * k, gain: 0.75 * g, rise: 0.005, fall: 0.13, pan: e.pan, from: k * 1.3 });
    tone(r, when, { from: 82, to: 48, gain: 0.35 * g, rise: 0.004, fall: 0.11, pan: e.pan });
    tone(r, when + 0.05, { from: 2900 + 600 * k, to: 2880 + 600 * k, gain: 0.018 * g, rise: 0.001, fall: 0.09, pan: e.pan });
  } else if (e.kind === 'musket') {
    const lv = e.level ?? 1;
    if (lv > 1.5) {
      /* the crash of a whole volley and its roll over the field: what three hundred muskets fired together are to the ear — not shots told apart
         but one tearing blow, half a second of it, and the field giving it back (one such sound to a volley; the single muskets ride on it) */
      const near = loudAt(e.far, 25) ** 0.5;
      burst(r, when, { type: 'bandpass', freq: 1300, q: 0.4, gain: 2.6 * near, rise: 0.012, fall: 2.4, pan: e.pan * 0.3, from: k });
      burst(r, when + 0.01, { type: 'lowpass', freq: 520, gain: 2.4 * near, rise: 0.02, fall: 3.2, pan: e.pan * 0.3, from: k + 1.1, sweep: 150 });
      burst(r, when + 0.3, { type: 'lowpass', freq: 230, gain: 1.1, rise: 0.3, fall: 4.5, pan: -e.pan * 0.3, from: k + 0.7 });
      return;
    }
    /* a musket of a volley: the crack of it, the blow of the charge */
    const v = lv * loudAt(e.far, 5) ** 0.55, air = Math.min(1, e.far / 220);
    burst(r, when, { type: 'bandpass', freq: 2300 - 900 * air + 500 * k, q: 0.8, gain: 2 * v * (1 - 0.6 * air), rise: 0.0015, fall: 0.3 + 0.1 * k, pan: e.pan, from: k * 1.9 });
    burst(r, when, { type: 'lowpass', freq: 520 - 200 * air, gain: 1.8 * v, rise: 0.003, fall: 0.5 + 0.2 * air, pan: e.pan, from: k * 1.3 + 0.4, sweep: 140 });
  } else if (e.kind === 'drum') {
    /* a side drum's stroke: the skin and the snares under it */
    const v = e.level ?? 1;
    tone(r, when, { from: 230, to: 150, gain: 0.3 * g * v, rise: 0.001, fall: 0.07, pan: e.pan });
    burst(r, when, { type: 'bandpass', freq: 2600 + 500 * k, q: 0.7, gain: 0.2 * g * v, rise: 0.001, fall: 0.045, pan: e.pan, from: k * 1.7 });
  } else if (e.kind === 'roll') {
    /* a ball of iron rolling over grass and clods: the brush of it through the stalks and a low knock when it takes a clod; fainter as it slows */
    const v = e.level ?? 1;
    burst(r, when, { type: 'bandpass', freq: 520 + 500 * v, q: 0.6, gain: 0.3 * g * v, rise: 0.05, fall: 0.3, pan: e.pan, from: k * 1.7 });
    if (k < 0.5) burst(r, when + 0.03, { type: 'lowpass', freq: 140, gain: 0.5 * g * Math.sqrt(v), rise: 0.006, fall: 0.12, pan: e.pan, from: k });
  } else {
    /* a horse of the limbers blows: breath through the lips, fluttering */
    burst(r, when, { type: 'bandpass', freq: 620 + 200 * k, q: 0.9, gain: 0.5 * g, rise: 0.05, fall: 0.42, pan: e.pan, from: k });
    burst(r, when + 0.09, { type: 'bandpass', freq: 1400, q: 2, gain: 0.15 * g, rise: 0.03, fall: 0.25, pan: e.pan, from: k + 1 });
  }
}
/** The wind over an open field: a low body that swells and falls, a thin hiss over it. Begins at the context's second `when`. */
export function wind(r: Rig, when: number, seconds: number): void {
  /* recorded: the wind in a field of wheat, in August, going round */
  const bed = r.rec?.kit.beds.wheat?.at;
  if (r.rec && bed) {
    const src = r.ctx.createBufferSource(), g = r.ctx.createGain();
    src.buffer = r.rec.beds; src.loop = true; src.loopStart = bed[0]; src.loopEnd = bed[0] + bed[1]; g.gain.value = 0.5;
    src.connect(g).connect(r.out); src.start(when, bed[0] + ((when * 0.37) % bed[1])); src.stop(when + seconds + 1);
    return;
  }
  for (const [freq, q, level, period, from] of [[310, 0.5, 0.2, 9.5, 0.2], [760, 0.7, 0.085, 6.1, 0.9], [2600, 0.8, 0.028, 4.3, 1.4]] as const) {
    const src = r.ctx.createBufferSource(), f = r.ctx.createBiquadFilter(), g = r.ctx.createGain();
    src.buffer = r.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    /* the swell: set point by point, a function of the second */
    g.gain.setValueAtTime(level, when);
    for (let t = 0; t <= seconds + period; t += period / 4) g.gain.linearRampToValueAtTime(level * (0.62 + 0.38 * Math.sin((t / period) * Math.PI * 2 + freq) + 0.2 * Math.sin(t * 0.23 + freq)), when + t);
    src.connect(f).connect(g).connect(r.out);
    src.start(when, from); src.stop(when + seconds + period);
  }
}
function rigOf(ctx: BaseAudioContext, level = 1): Rig {
  /* the loudest gun must not break the loudspeaker: everything goes through one soft limiter */
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(), after = ctx.createGain();
  out.gain.value = MASTER * level; limit.threshold.value = -10; limit.knee.value = 10; limit.ratio.value = 9; limit.attack.value = 0.002; limit.release.value = 0.22; after.gain.value = AFTER;
  out.connect(limit).connect(after).connect(ctx.destination);
  return { ctx, out, noise: noiseOf(ctx) };
}

export interface Heard { eye: THREE.Vector3; bearing: number; batteries: Battery[]; seedOf(row: number, man: number): number; /** the field's seconds */ sec: number; /** who walks near by (the non-commissioned officer): where he is now */ walker: { x: number; z: number } | null;
  /** F-44: he stands by a small scene, not in the ranks: its men and horses where they stand, those of it who may walk, its balls on their way; and how
   *  far off (m) a gun is still heard from there (GUN_HEARD if none) */
  scene?: { spots: readonly { x: number; z: number; kind: 'man' | 'horse' }[]; walkers: readonly { n: number; x: number; z: number }[]; rolls: readonly { x: number; z: number; speed: number }[]; guns?: number;
    /** how much louder the whole of a quiet scene is set, so that it too stands near −16 LUFS (1 if none) */ level?: number } }
/** a ball is heard rolling while it goes faster than this (m/s), and at its loudest from ROLL_FULL up */
export const ROLL_HEARD = 0.12, ROLL_FULL = 3.5;
/** The sound of the ranks. `update` each frame with the scene's own seconds; it sounds while `on`. */
export class RankSound {
  private rig: Rig | null = null; private live: AudioContext | null = null; private on = false;
  private last = -1; private readonly fired = new Map<number, number>(); private walked = 0; private at: { x: number; z: number } | null = null; private steps = 0;
  private readonly were = new Map<number, { x: number; z: number; gone: number }>(); private rolled = 0; private level = 1;
  /** every event since the beginning, for a rendering to a file (kept only while asked for) */
  log: SoundEvent[] | null = null;
  private windTill = -1;
  /** the page's audio folder (the set of recordings lies under it) */
  static base = (): string => (typeof window !== 'undefined' && (window as unknown as { __CHRONO_AUDIO?: string }).__CHRONO_AUDIO) || 'audio/';
  /** The field's set as it lies on the page: its table and two files. */
  static async raw(base = RankSound.base()): Promise<RawKit> {
    const get = async (f: string): Promise<Response> => { const r = await fetch(base + FIELD_KIT + f); if (!r.ok) throw new Error(`${f} ${r.status}`); return r; };
    const [kit, strikes, beds] = await Promise.all([get('foley.json').then((r) => r.json() as Promise<Kit>), get('strikes.mp3').then((r) => r.arrayBuffer()), get('beds.mp3').then((r) => r.arrayBuffer())]);
    return { kit, strikes, beds };
  }
  /** whether the recordings have come (false: the sounds are reckoned) */
  get recorded(): boolean { return !!this.rig?.rec; }
  setOn(on: boolean): void {
    this.on = on;
    if (on && !this.live && typeof AudioContext !== 'undefined') {
      this.live = new AudioContext(); this.rig = rigOf(this.live);
      /* the recordings are read only now, with «Звук» on; until they have come, and if they do not, the sounds are reckoned */
      const ctx = this.live, rig = this.rig;
      void RankSound.raw().then(async (raw) => { const [strikes, beds] = await Promise.all([ctx.decodeAudioData(raw.strikes), ctx.decodeAudioData(raw.beds)]); rig.rec = { kit: raw.kit, strikes, beds }; this.windTill = -1; })
        .catch((e) => { rig.rec = null; console.warn('ranksound: the recorded set did not come', e); });
    }
    if (this.live) void (on ? this.live.resume() : this.live.suspend()).catch(() => undefined);
  }
  /** F-44: sounds asked from outside (a volley given at an order, a drum): made when their seconds come */
  also(list: readonly SoundEvent[]): void { this.asked.push(...list); }
  private asked: SoundEvent[] = [];
  /** `t`: the scene's seconds (those of the men about him). */
  update(t: number, h: Heard): void {
    if (t < 0) return;
    if (this.last < 0 || t < this.last || t - this.last > 2) { this.last = t; this.at = null; this.windTill = -1; this.were.clear(); this.rolled = t; }
    const yaw = (h.bearing * Math.PI) / 180, rx = Math.cos(yaw), rz = Math.sin(yaw);
    const side = (x: number, z: number): { far: number; pan: number } => { const dx = x - h.eye.x, dz = z - h.eye.z, far = Math.hypot(dx, dz) || 1; return { far, pan: (dx * rx + dz * rz) / far }; };
    const events: SoundEvent[] = h.scene ? stirring(this.last, t, h.scene.spots, side) : shifting(this.last, t);
    if (h.scene) {
      /* whoever of the scene walks: a step for every 0.74 m he has gone */
      for (const w of h.scene.walkers) {
        const was = this.were.get(w.n);
        if (was) { was.gone += Math.hypot(w.x - was.x, w.z - was.z); was.x = w.x; was.z = w.z; while (was.gone > 0.74) { was.gone -= 0.74; const s = side(w.x, w.z); if (s.far < 40) events.push({ kind: 'step', at: t, late: 0, far: s.far, pan: s.pan * 0.9, seed: ++this.steps }); } }
        else this.were.set(w.n, { x: w.x, z: w.z, gone: 0 });
      }
      /* a ball on its way: the brush of it, four times a second while it rolls */
      while (this.rolled + 0.25 <= t) {
        this.rolled += 0.25;
        for (const b of h.scene.rolls) if (b.speed > ROLL_HEARD) { const s = side(b.x, b.z); if (s.far < 60) events.push({ kind: 'roll', at: this.rolled, late: 0, far: s.far, pan: s.pan, seed: Math.round(this.rolled * 4), level: Math.min(1, b.speed / ROLL_FULL) }); }
      }
    }
    if (this.asked.length) { events.push(...this.asked); this.asked = []; }
    const reach = h.scene?.guns ?? GUN_HEARD;
    if (this.rig && this.level !== (h.scene?.level ?? 1)) { this.level = h.scene?.level ?? 1; (this.rig.out as GainNode).gain.value = MASTER * this.level; }
    /* the guns: a battery's new volley gives each of its guns its shot */
    for (const b of h.batteries) {
      const { far, pan } = side(b.x, b.z);
      if (far > reach || b.volley === undefined || !b.firing) continue;
      const known = this.fired.get(b.row);
      if (known === b.volley) continue;
      this.fired.set(b.row, b.volley);
      shotsOf(b, h.seedOf).forEach((fire, m) => {
        const at = t + (fire - h.sec);
        /* a shot fired before he came is heard yet, if its sound is still on the way */
        const late = far / SOUND_SPEED;
        if (at + late >= this.last - 0.05) events.push({ kind: 'gun', at, late, far, pan: Math.max(-1, Math.min(1, pan + (m - (b.guns - 1) / 2) * (6 / Math.max(6, far)))), seed: b.row * 31 + m });
      });
    }
    /* the one who walks: a step for every 0.74 m he has gone */
    if (h.walker) {
      if (this.at) { this.walked += Math.hypot(h.walker.x - this.at.x, h.walker.z - this.at.z); while (this.walked > 0.74) { this.walked -= 0.74; const s = side(h.walker.x, h.walker.z); events.push({ kind: 'step', at: t, late: 0, far: s.far, pan: s.pan * 0.9, seed: ++this.steps }); } }
      this.at = { x: h.walker.x, z: h.walker.z };
    }
    this.log?.push(...events);
    const r = this.rig, ctx = this.live;
    if (this.on && r && ctx && ctx.state === 'running') {
      const now = ctx.currentTime;
      /* (the wind waits for the recordings to have come, or not to come: it is not begun reckoned and gone on recorded) */
      if (this.windTill < t + 5 && r.rec !== undefined) { wind(r, now, 60); this.windTill = t + 55; }
      for (const e of events.slice(0, VOICES)) sound(r, e, now + Math.max(0, e.at + e.late - t));
    }
    this.last = t;
  }
  /** The scene's seconds `from` … `to` as sound, out of the events kept in `log`: two channels of samples at `rate`. */
  static async render(events: readonly SoundEvent[], from: number, to: number, rate = 44100, raw?: RawKit, level = 1): Promise<[Float32Array, Float32Array]> {
    const ctx = new OfflineAudioContext(2, Math.ceil((to - from) * rate), rate), r = rigOf(ctx, level);
    /* with the set given, the file carries the recordings the page plays (each file is decoded from a copy: decoding takes the bytes away) */
    if (raw) { const [strikes, beds] = await Promise.all([ctx.decodeAudioData(raw.strikes.slice(0)), ctx.decodeAudioData(raw.beds.slice(0))]); r.rec = { kit: raw.kit, strikes, beds }; }
    wind(r, 0, to - from);
    for (const e of events) { const when = e.at + e.late - from; if (when >= 0 && when < to - from) sound(r, e, when); }
    const b = await ctx.startRendering();
    return [b.getChannelData(0), b.getChannelData(1)];
  }
  dispose(): void { void this.live?.close().catch(() => undefined); this.live = null; this.rig = null; }
}
