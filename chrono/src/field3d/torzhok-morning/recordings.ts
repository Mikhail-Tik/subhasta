/* field3d/torzhok-morning/recordings.ts — G-8: the living voices of the morning, laid in their places (`Voices.take`) before the scene
   reckons its times. Recorded for the project with the performers' consent; in the files there is a role and a number and nothing else.
   A line whose file is not there, does not come or cannot be read stays a caption, and its mouth goes by the caption's syllables.
   (`voices/` also keeps grishka-5…9 for the evening with the courier and kutuzov-kluch for another scene: this one does not ask for them.) */
import { LINES, Voices, type VoiceKey } from './talk';

export type Said = Exclude<VoiceKey, 'ambience'>;
/** a recording as the mouth and the ear both need it: its samples, how many a second */
export interface Recording { samples: Float32Array; rate: number }
/** what is in the folder now: the page is built with whichever of the five are there */
const FILES = import.meta.glob<string>('./voices/{grishka-1,grishka-2,grishka-3,grishka-4,kutuzov-1}.mp3', { query: '?url&no-inline', import: 'default', eager: true });
export const addressOf = (key: Said): string | undefined => FILES[`./voices/${key}.mp3`];

/** Read without a sound and without asking for one: a context that never plays may decode before anybody has pressed anything. */
async function read(key: Said): Promise<Recording | null> {
  const url = addressOf(key); if (!url) return null;
  const res = await fetch(url); if (!res.ok) return null;
  const b = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await res.arrayBuffer());
  return { samples: b.getChannelData(0), rate: b.sampleRate };
}
/** Every line's recording that can be had is put in its place; which those are is told back. */
export async function withRecordings(voices = new Voices(), from: (key: Said) => Promise<Recording | null> = read): Promise<{ voices: Voices; laid: Said[] }> {
  const laid: Said[] = [];
  await Promise.all((Object.keys(LINES) as Said[]).map(async (key) => { const r = await from(key).catch(() => null); if (r?.samples.length) { voices.take(key, r.samples, r.rate); laid.push(key); } }));
  return { voices, laid: laid.sort() };
}
