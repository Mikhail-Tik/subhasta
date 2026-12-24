/* field3d/room/song.ts — a song of the scene (board V-1, schema 2.21): somebody begins, the neighbours take it up, and each voice is heard
   from the one who sings.

   The parts (a garmon, a leader, the men, the women, the murmur of the field) are files made offline from printed notes by tools/sing.py;
   nothing is asked for before «Звук» is pressed. They play as one on the clock of the sound, round after round with a rest between, each
   from its own place: nearer is louder and clearer, farther is duller and a little late, as sound comes over a field. What is sung now is
   given to the screen (the words) and to the people (acts.ts: who sings is seen to sing). It knows no scene by name. */

import type { SceneSong } from '../../types/sandbox';

export interface SongFile {
  seconds: number; intro: number; made: string;
  parts: Record<string, { file: string; at: number; seconds: number }>;
  lines: { who: string; when: [number, number]; text: string }[];
}
export interface P3 { x: number; y: number; z: number }

/* ———— what is sung at a moment: pure ———— */

/** The moment within the round: seconds of the song, or of the rest after it (from `seconds` on). */
export const inRound = (at: number, song: Pick<SongFile, 'seconds'>, rest: number): { round: number; at: number } => {
  const long = song.seconds + rest, round = Math.floor(Math.max(0, at) / long);
  return { round, at: Math.max(0, at) - round * long };
};
/** The line heard at `at` seconds of the song; null between the lines. */
export const lineAt = (song: Pick<SongFile, 'lines'>, at: number): SongFile['lines'][number] | null => song.lines.find((l) => at >= l.when[0] - 0.15 && at < l.when[1]) ?? null;
/** How far a voice's owner is into singing, 0…1: drawn in before the first word, let go after the last. `parts` — whose lines are theirs. */
export function voiced(song: Pick<SongFile, 'lines'>, at: number, parts: readonly string[]): number {
  let k = 0;
  for (const l of song.lines) if (parts.includes(l.who)) k = Math.max(k, Math.min(1, Math.max(0, (at - l.when[0] + 0.7) / 0.7), Math.max(0, (l.when[1] + 0.9 - at) / 0.9)));
  return k;
}
/** What the air takes: the highest pitch that comes over `d` metres of a field, Hz. */
export const airOver = (d: number): number => Math.max(700, 13000 / (1 + (d / 26) ** 1.35));

/* ———— who sings now: read by the people of the scene (acts.ts) ———— */
let now: ((id: string) => number) | null = null;
/** How far a figure is into singing at this frame, 0…1; 0 where no song is heard. */
export const singing = (id: string): number => (now ? now(id) : 0);

/* ———— the players ———— */
const RATE = 24000, SOUND = 343;
interface Player { gain: GainNode; pan: PannerNode; air: BiquadFilterNode; delay: DelayNode | null; at: P3; far: number }

export function createSong(ctx: AudioContext, song: SceneSong, base: string, placeOf: (who: string) => P3 | null, fine = true) {
  const life = new AbortController(), out = ctx.createGain(), press = ctx.createDynamicsCompressor(), level = ctx.createGain();
  /* by the fire five voices and a garmon come together: held under the ceiling, and still heard from the edge of the field */
  level.gain.value = 0.6;
  press.threshold.value = -24; press.ratio.value = 4; press.attack.value = 0.01; press.release.value = 0.3;
  out.gain.value = 0.95;
  out.connect(press).connect(level).connect(ctx.destination);
  const players = song.players.map((p): Player & { part: string } => {
    const spot = (p.who ? placeOf(p.who) : null) ?? { x: p.at?.[0] ?? 0, y: p.at?.[1] ?? 1.3, z: p.at?.[2] ?? 0 };
    const gain = ctx.createGain(), air = ctx.createBiquadFilter(), delay = p.late ? ctx.createDelay(0.4) : null;
    const pan = new PannerNode(ctx, { panningModel: fine ? 'HRTF' : 'equalpower', distanceModel: 'inverse', refDistance: p.reach ?? 4, rolloffFactor: 1, positionX: spot.x, positionY: spot.y, positionZ: spot.z });
    gain.gain.value = p.gain; air.type = 'lowpass'; air.frequency.value = 9000; air.Q.value = 0.3;
    if (delay) gain.connect(delay).connect(air); else gain.connect(air);
    air.connect(pan).connect(out);
    return { part: p.part, gain, pan, air, delay, at: spot, far: 0 };
  });
  let asked = false, file: SongFile | null = null, began = -1, lastRound = -1, disposed = false;
  const buffers = new Map<string, AudioBuffer>(), playing = new Set<AudioBufferSourceNode>(), started = new Set<string>();
  const rest = song.rest ?? 26, looped = new Set(song.players.filter((p) => p.plays === 'always').map((p) => p.part)), between = new Set(song.players.filter((p) => p.plays === 'rest').map((p) => p.part));

  function start(part: string, from: number, loop = false): void {
    const p = file?.parts[part], buffer = p && buffers.get(p.file);
    if (!p || !buffer || disposed) return;
    players.forEach((to, i) => {
      if (to.part !== part) return;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(to.gain);
      if (loop) { src.loop = true; src.loopStart = p.at; src.loopEnd = p.at + p.seconds; src.start(0, p.at + ((i * 5.7) % p.seconds)); }
      else {
        const lead = 0.06, off = Math.max(0, from) + (from < 0 ? 0 : lead);
        if (off >= p.seconds) { src.disconnect(); return; }
        src.start(ctx.currentTime + (from < 0 ? -from : lead), p.at + off, p.seconds - off);
      }
      playing.add(src);
      src.onended = () => { playing.delete(src); src.disconnect(); };
    });
  }
  async function load(): Promise<void> {
    const get = async (name: string): Promise<Response> => { const r = await fetch(`${base}${song.dir}/${name}`, { signal: life.signal }); if (!r.ok) throw new Error(String(r.status)); return r; };
    const f = (await (await get('song.json')).json()) as SongFile;
    if (life.signal.aborted) return;
    file = f;
    /* what begins the song comes first; the chorus and the field may come while it is already heard, and join at the place it has reached */
    for (const name of [...new Set(Object.values(f.parts).map((p) => p.file))]) {
      if (buffers.has(name)) continue;
      const bytes = await (await get(name)).arrayBuffer();
      /* read at the rate they are written at: half the memory of the device's own */
      const heard = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes);
      if (life.signal.aborted) return;
      buffers.set(name, heard);
      if (began < 0) began = ctx.currentTime + 0.9;
      for (const part of looped) if (f.parts[part]?.file === name) start(part, 0, true);
    }
  }
  const at = (): number => (began < 0 ? -1 : ctx.currentTime - began);
  now = (id) => {
    if (!file || began < 0 || ctx.state !== 'running') return 0;
    const own = [...(song.sings[id] ?? [])];
    return own.length ? voiced(file, inRound(at(), file, rest).at, own) : 0;
  };
  const mine = now;
  return {
    /** «Звук» is on: the parts are read, once; a failure (no network) leaves the scene with the sounds it makes itself, and the next
     *  press of the button asks again */
    begin(): void { if (!asked && !disposed) { asked = true; load().catch(() => { asked = false; }); } },
    get made(): string { return file?.made ?? ''; },
    /** the song has a murmur of its own: the bed of noise under it steps back */
    get murmurs(): boolean { return !!file && [...looped].some((p) => buffers.has(file!.parts[p]?.file ?? '')); },
    /** a frame: who is heard from where; what is due begins */
    update(eye: P3): void {
      if (disposed || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      for (const p of players) {
        const d = Math.hypot(eye.x - p.at.x, eye.y - p.at.y, eye.z - p.at.z);
        if (Math.abs(d - p.far) < 0.05) continue;
        p.far = d;
        p.air.frequency.setTargetAtTime(airOver(d), t, 0.12);
        p.delay?.delayTime.setTargetAtTime(Math.min(0.39, d / SOUND), t, 0.4);
      }
      if (!file || began < 0) return;
      const r = inRound(at(), file, rest);
      if (at() < 0) return;
      if (r.round !== lastRound) { lastRound = r.round; started.clear(); }
      for (const part of Object.keys(file.parts)) {
        if (looped.has(part) || started.has(part) || !buffers.has(file.parts[part]!.file)) continue;
        const from = between.has(part) ? r.at - file.seconds - 0.6 : r.at;
        if (from < 0) continue;
        started.add(part);
        start(part, from);
      }
    },
    /** what the screen says now: the line sung, or the garmon alone; null in the rest and before it begins */
    heard(): { who: string; text: string } | null {
      if (!file || began < 0 || at() < 0) return null;
      const r = inRound(at(), file, rest);
      if (r.at > file.seconds) return null;
      const l = lineAt(file, r.at);
      return l ? { who: l.who, text: l.text } : r.at < file.intro ? { who: 'intro', text: '' } : null;
    },
    /** an old recording is being listened to: the scene steps back, then returns */
    duck(on: boolean): void { out.gain.setTargetAtTime(on ? 0.06 : 0.95, ctx.currentTime, 0.25); },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      life.abort();
      if (now === mine) now = null;
      for (const s of playing) { s.onended = null; try { s.stop(); } catch { /* not begun */ } s.disconnect(); }
      playing.clear(); buffers.clear();
      for (const p of players) { p.gain.disconnect(); p.delay?.disconnect(); p.air.disconnect(); p.pan.disconnect(); }
      out.disconnect(); press.disconnect(); level.disconnect();
    },
  };
}
export type Song = ReturnType<typeof createSong>;
