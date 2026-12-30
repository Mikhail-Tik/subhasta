/* field3d/torzhok-morning/talk.ts — G-8: the words of the scene and the six places kept for living voices.
   Every word here is ours (a reconstruction): Гришка is invented, and no source gives Kutuzov a word at Torzhok. He has one question in
   the whole scene and nothing else is to be written for him.
   A place without a recording plays as a caption, and the mouth then moves by the caption's own syllables at the length written here.
   When a recording is put in its place (`Voices.take`), the line is as long as the recording and the mouth opens by its loudness, forty
   times a second: nothing goes round in a circle, and no speech is ever synthesised. */
export type VoiceKey = 'grishka-1' | 'grishka-2' | 'grishka-3' | 'grishka-4' | 'kutuzov-1' | 'ambience';
export interface Line { key: VoiceKey; who: 'grishka' | 'kutuzov'; text: string; /** seconds, while there is no recording */ len: number; /** how it is said: for the one who records it */ manner: string }
export const LINES: Record<Exclude<VoiceKey, 'ambience'>, Line> = {
  'grishka-1': { key: 'grishka-1', who: 'grishka', text: 'Едет! Кутузов едет!', len: 2.4, manner: 'крик на весь двор' },
  'grishka-2': { key: 'grishka-2', who: 'grishka', text: 'Здравия желаю, ваша светлость!', len: 2.6, manner: 'голос дрогнул' },
  'kutuzov-1': { key: 'kutuzov-1', who: 'kutuzov', text: 'Как звать тебя, братец?', len: 2.1, manner: 'тепло, с усмешкой' },
  'grishka-3': { key: 'grishka-3', who: 'grishka', text: 'Гришка. Коней запрягаю.', len: 3.0, manner: 'гордо' },
  'grishka-4': { key: 'grishka-4', who: 'grishka', text: 'А вы его прогоните? Бонапарта?', len: 3.2, manner: 'вдогонку карете' },
};

const clamp = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x), smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** how open the mouth is by the second of a line, 0…1, and where the line's parts begin */
export interface Mouth { len: number; open: (u: number) => number; /** the seconds at which speech begins again after a silence (the first is the line's own beginning) */ starts: number[] }

const VOWEL: Record<string, number> = { а: 1, я: 0.95, о: 0.8, ё: 0.8, э: 0.7, е: 0.62, и: 0.36, ы: 0.42, у: 0.4, ю: 0.42 };
/** A caption's own mouth: a syllable for each vowel, the lips shut on б, п, м, a silence at each full stop. Used only while there is no
    recording; marked so in the scene's card. */
export function spoken(text: string, len: number): Mouth {
  const beats: { w: number; open: number; shut: boolean; gap: boolean }[] = []; let shut = false;
  for (const ch of text.toLowerCase()) {
    if (ch in VOWEL) { beats.push({ w: 1, open: VOWEL[ch]!, shut, gap: false }); shut = false; } else if ('бпм'.includes(ch)) shut = true;
    else if ('.!?'.includes(ch)) beats.push({ w: 2.6, open: 0, shut: false, gap: true }); else if (ch === ',') beats.push({ w: 1.1, open: 0, shut: false, gap: true });
  }
  while (beats.length && beats.at(-1)!.gap) beats.pop();
  const lead = 0.06, tail = 0.12, all = beats.reduce((s, b) => s + b.w, 0), unit = (len - lead - tail) / (all || 1), at: number[] = []; let x = lead; for (const b of beats) { at.push(x); x += b.w * unit; }
  const starts = [lead]; beats.forEach((b, i) => { if (b.gap && i + 1 < beats.length) starts.push(at[i + 1]!); });
  const open = (u: number): number => { let v = 0; beats.forEach((b, i) => { if (b.gap) return; const a = at[i]!, w = b.w * unit, k = smooth(a - 0.02, a + 0.38 * w, u) * (1 - smooth(a + 0.55 * w, a + 1.05 * w, u)); v = Math.max(v, b.open * k * (b.shut ? smooth(a, a + 0.22 * w, u) : 1)); }); return v; };
  return { len, open, starts };
}
/** A recording's own mouth: its loudness in windows of 25 ms, set against its own loud places (not its one loudest), with the breath
    between words left shut. */
export function heard(samples: Float32Array, rate: number): Mouth {
  const hop = Math.round(rate / 40), n = Math.max(1, Math.floor(samples.length / hop)), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; const a = i * hop, b = Math.min(samples.length, a + hop); for (let k = a; k < b; k++) s += samples[k]! * samples[k]!; e[i] = Math.sqrt(s / Math.max(1, b - a)); }
  const sorted = Float32Array.from(e).sort(), top = sorted[Math.floor(0.92 * (n - 1))]! || 1e-6, floor = Math.max(0.08 * top, 2 * sorted[Math.floor(0.1 * (n - 1))]!);
  const v = Float32Array.from(e, (x) => clamp((x - floor) / (top - floor)) ** 0.6);
  /* the jaw cannot follow a single window: a short mean, quicker to open than to close */
  const out = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { y += (v[i]! - y) * (v[i]! > y ? 0.7 : 0.35); out[i] = y; }
  const starts: number[] = []; let quiet = 99; for (let i = 0; i < n; i++) { if (out[i]! > 0.12) { if (quiet >= 8) starts.push(Math.max(0, (i - 1) / 40)); quiet = 0; } else quiet++; }
  const open = (u: number): number => { const f = clamp(u * 40 / Math.max(1, n - 1)) * (n - 1), i = Math.floor(f), k = f - i; return u < 0 || u > n / 40 ? 0 : out[i]! * (1 - k) + out[Math.min(n - 1, i + 1)]! * k; };
  return { len: samples.length / rate, open, starts: starts.length ? starts : [0] };
}
/** The scene's voices: a caption's mouth for each line until a recording is put in its place. */
export class Voices {
  private readonly mouths = new Map<VoiceKey, Mouth>(); private readonly real = new Set<VoiceKey>();
  constructor() { for (const l of Object.values(LINES)) this.mouths.set(l.key, spoken(l.text, l.len)); }
  take(key: VoiceKey, samples: Float32Array, rate: number): void { this.mouths.set(key, heard(samples, rate)); this.real.add(key); }
  of(key: Exclude<VoiceKey, 'ambience'>): Mouth { return this.mouths.get(key)!; }
  recorded(key: VoiceKey): boolean { return this.real.has(key); }
}
