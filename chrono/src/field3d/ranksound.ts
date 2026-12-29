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
   stand, the steps of whoever of them walks, a spent ball rolling in over the grass, the guns far off. */
import * as THREE from 'three';

export type SoundKind = 'gun' | 'step' | 'rustle' | 'clink' | 'snort' | 'stamp' | 'roll' | 'musket' | 'drum';
/** One sound: when (the scene's seconds) it is made, how late it is heard, how far off (m) and from which side (−1 left … 1 right). */
export interface SoundEvent { kind: SoundKind; at: number; late: number; far: number; pan: number; seed: number; /** how hard (a rolling ball: by its speed), 0…1; 1 if none */ level?: number }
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
    if (kind) out.push({ kind, at, late: far / SOUND_SPEED, far, pan, seed: k });
  }
  return out;
}
/** how loud a thing `far` metres off is beside the same thing at `near` metres: the inverse of the distance, never over one */
export const loudAt = (far: number, near: number): number => Math.min(1, near / Math.max(near, far));

/* ── the voices: each a few noise bursts and tones with their own rise and fall ── */
function noiseOf(ctx: BaseAudioContext): AudioBuffer {
  const b = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate), w = b.getChannelData(0);
  let seed = 1812;
  for (let i = 0; i < w.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; w[i] = seed / 2147483648; }
  return b;
}
interface Rig { ctx: BaseAudioContext; out: AudioNode; noise: AudioBuffer }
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
    /* a musket of a volley: the crack of it, the blow of the charge, and what the field gives back; a hundred of them run into one tearing sound */
    const v = (e.level ?? 1) * loudAt(e.far, 5) ** 0.55, air = Math.min(1, e.far / 220);
    burst(r, when, { type: 'bandpass', freq: 2300 - 900 * air + 500 * k, q: 0.8, gain: 0.55 * v * (1 - 0.6 * air), rise: 0.0015, fall: 0.05 + 0.03 * k, pan: e.pan, from: k * 1.9 });
    burst(r, when, { type: 'lowpass', freq: 520 - 200 * air, gain: 0.5 * v, rise: 0.003, fall: 0.16 + 0.1 * air, pan: e.pan, from: k * 1.3 + 0.4, sweep: 140 });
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
function rigOf(ctx: BaseAudioContext): Rig {
  /* the loudest gun must not break the loudspeaker: everything goes through one soft limiter */
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor();
  out.gain.value = 1; limit.threshold.value = -10; limit.knee.value = 10; limit.ratio.value = 9; limit.attack.value = 0.002; limit.release.value = 0.22;
  out.connect(limit).connect(ctx.destination);
  return { ctx, out, noise: noiseOf(ctx) };
}

export interface Heard { eye: THREE.Vector3; bearing: number; batteries: Battery[]; seedOf(row: number, man: number): number; /** the field's seconds */ sec: number; /** who walks near by (the non-commissioned officer): where he is now */ walker: { x: number; z: number } | null;
  /** F-44: he stands by a small scene, not in the ranks: its men and horses where they stand, those of it who may walk, its balls on their way; and how
   *  far off (m) a gun is still heard from there (GUN_HEARD if none) */
  scene?: { spots: readonly { x: number; z: number; kind: 'man' | 'horse' }[]; walkers: readonly { n: number; x: number; z: number }[]; rolls: readonly { x: number; z: number; speed: number }[]; guns?: number } }
/** a ball is heard rolling while it goes faster than this (m/s), and at its loudest from ROLL_FULL up */
export const ROLL_HEARD = 0.12, ROLL_FULL = 3.5;
/** The sound of the ranks. `update` each frame with the scene's own seconds; it sounds while `on`. */
export class RankSound {
  private rig: Rig | null = null; private live: AudioContext | null = null; private on = false;
  private last = -1; private readonly fired = new Map<number, number>(); private walked = 0; private at: { x: number; z: number } | null = null; private steps = 0;
  private readonly were = new Map<number, { x: number; z: number; gone: number }>(); private rolled = 0;
  /** every event since the beginning, for a rendering to a file (kept only while asked for) */
  log: SoundEvent[] | null = null;
  private windTill = -1;
  setOn(on: boolean): void {
    this.on = on;
    if (on && !this.live && typeof AudioContext !== 'undefined') { this.live = new AudioContext(); this.rig = rigOf(this.live); }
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
      if (this.windTill < t + 5) { wind(r, now, 60); this.windTill = t + 55; }
      for (const e of events.slice(0, VOICES)) sound(r, e, now + Math.max(0, e.at + e.late - t));
    }
    this.last = t;
  }
  /** The scene's seconds `from` … `to` as sound, out of the events kept in `log`: two channels of samples at `rate`. */
  static async render(events: readonly SoundEvent[], from: number, to: number, rate = 44100): Promise<[Float32Array, Float32Array]> {
    const ctx = new OfflineAudioContext(2, Math.ceil((to - from) * rate), rate), r = rigOf(ctx);
    wind(r, 0, to - from);
    for (const e of events) { const when = e.at + e.late - from; if (when >= 0 && when < to - from) sound(r, e, when); }
    const b = await ctx.startRendering();
    return [b.getChannelData(0), b.getChannelData(1)];
  }
  dispose(): void { void this.live?.close().catch(() => undefined); this.live = null; this.rig = null; }
}
