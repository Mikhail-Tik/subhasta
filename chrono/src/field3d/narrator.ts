/* field3d/narrator.ts — the narrator on the ground: as the battle's clock reaches a phase, its text is read aloud (Russian, or
   the editors' English) and shown as a caption.

   The recordings and their manifest are made offline by tools/narrate.py (synthetic voices; their engines and licences are in
   the manifest and shown on the page). Nothing is read until the viewer turns the voice on (browsers play sound only after a
   tap). What is heard is a function of the clock: the phase in force at this minute; a jump of the clock starts that phase's
   recording from its beginning; a pause of the clock pauses it. In the film the director names the phase of the scene on the
   screen, so the voice reads what the screen shows. */
import { battleClock } from '../core/battle';
import type { TacticalBattle } from '../types/chronoglobe';

interface Line { file: string; seconds: number; text: string }
interface Manifest {
  battle: string; basis: string;
  voices: Record<'ru' | 'en', { name: string; engine: string; author: string; licence: string; url: string }>;
  phases: { date: string; time: string; title: string; ru: Line; en: Line }[];
}
export type Voice = 'off' | 'ru' | 'en';

export class Narrator {
  private manifest: Manifest | null = null;
  private readonly audio = new Audio();
  private readonly lifetime = new AbortController();
  private readonly at: number[] = [];
  private voice: Voice = 'off';
  private playing = -1;
  private lastMinute = Number.NaN;
  readonly caption = document.createElement('p');
  /** the film (field3d/director.ts) names the phase on the screen (−1: none, a night crossed in the dark); null — the phase
   *  in force at the minute */
  film: number | null = null;

  constructor(private readonly base: string, private readonly b: TacticalBattle) {
    this.caption.className = 'cg-g-caption';
    this.caption.hidden = true;
    this.audio.preload = 'none';
    this.audio.addEventListener('ended', () => { this.caption.hidden = true; }, { signal: this.lifetime.signal });
  }

  /** Reads the manifest; a battle without recordings simply has no voice. */
  async load(): Promise<boolean> {
    try {
      const { signal } = this.lifetime;
      const r = await fetch(`${this.base}${this.b.id}/narration.json`, { signal });
      if (!r.ok) return false;
      const m = (await r.json()) as Manifest;
      if (signal.aborted || m.battle !== this.b.id || m.phases.length !== this.b.phases.length) return false;
      const clock = battleClock(this.b);
      for (const p of m.phases) this.at.push(clock(p.time, p.date || undefined));
      this.manifest = m;
      return true;
    } catch { return false; }
  }

  /** who reads, for the card */
  credit(): string {
    const v = this.manifest?.voices;
    if (!v) return '';
    return `Голос рассказчика синтезирован. Русский: ${v.ru.name} (${v.ru.author}), ${v.ru.engine}, лицензия ${v.ru.licence} — читает текст фаз пакета. Английский: ${v.en.name}, ${v.en.engine}, лицензия ${v.en.licence} — перевод редакции.`;
  }

  set(voice: Voice): void {
    this.voice = voice;
    this.playing = -1;
    this.audio.pause();
    this.caption.hidden = true;
    this.lastMinute = Number.NaN;
  }

  /** The frame: the phase in force at `minutes`; `rate` 0 is the clock paused. */
  update(minutes: number, rate: number): void {
    const m = this.manifest;
    if (!m || this.voice === 'off') return;
    let k = -1;
    if (this.film !== null) k = this.film < this.at.length ? this.film : -1;
    else for (let i = 0; i < this.at.length; i++) if (this.at[i]! <= minutes) k = i;
    const jumped = !Number.isNaN(this.lastMinute) && Math.abs(minutes - this.lastMinute) > 2;
    this.lastMinute = minutes;
    if (k !== this.playing || jumped) {
      this.playing = k;
      this.audio.pause();
      if (k < 0) { this.caption.hidden = true; return; }
      const line = m.phases[k]![this.voice];
      this.audio.src = this.base + `${this.b.id}/` + line.file;
      this.caption.textContent = line.text;
      this.caption.hidden = false;
      if (rate > 0) void this.audio.play().catch(() => { /* the browser refused sound: the caption stays */ });
      return;
    }
    if (rate > 0 && this.audio.paused && !this.audio.ended && this.audio.src && this.audio.currentTime > 0) void this.audio.play().catch(() => {});
    if (rate === 0 && !this.audio.paused) this.audio.pause();
  }

  dispose(): void {
    if (this.lifetime.signal.aborted) return;
    this.lifetime.abort();
    this.manifest = null;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load(); // cancel fetching/decoding the previous phase immediately
    this.caption.remove();
  }
}
