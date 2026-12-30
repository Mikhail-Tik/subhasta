/* tests/torzhok-golosa.test.ts — G-8: the living voices of the morning at Torzhok. A file that is there moves the mouth and the clock;
   a file that is not leaves the caption; the files say a role and nothing of who spoke, where or on what. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { times, Meeting } from '../src/field3d/torzhok-morning/meeting';
import { addressOf, withRecordings, type Recording, type Said } from '../src/field3d/torzhok-morning/recordings';
import { LINES, Voices } from '../src/field3d/torzhok-morning/talk';
// @ts-expect-error a script of the tools, without types
import { cues } from '../tools/torzhok-morning/cues.mjs';

const DIR = 'src/field3d/torzhok-morning/voices', RATE = 16000;
/** bursts of a plain hum where speech would be: [from, to] seconds */
const hum = (len: number, ...at: [number, number][]): Recording => { const s = new Float32Array(Math.round(len * RATE)); for (const [a, b] of at) for (let i = Math.round(a * RATE); i < b * RATE; i++) s[i] = 0.4 * Math.sin(i * 0.09); return { samples: s, rate: RATE }; };
const ASK = hum(1.66, [0.05, 0.8], [1.12, 1.55]), NAME = hum(2.13, [0.05, 0.6], [0.95, 2.05]);
const two = async (k: Said): Promise<Recording | null> => (k === 'kutuzov-1' ? ASK : k === 'grishka-3' ? NAME : null);

describe('the living voices of the morning at Torzhok', () => {
  it('the scene has a file for each of its five lines', () => { for (const k of Object.keys(LINES) as Said[]) expect(addressOf(k), k).toMatch(/\.mp3/); });
  it('the files are named by role and number, and carry no tag of any kind', () => {
    const names = readdirSync(DIR).sort(); expect(names).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `grishka-${n}.mp3`).concat('kutuzov-1.mp3', 'kutuzov-kluch.mp3'));
    for (const n of names) { const b = readFileSync(`${DIR}/${n}`), text = new TextDecoder('latin1').decode(b); expect(b[0], n).toBe(0xff); /* the sound begins at the first byte: no ID3 before it */ expect(text.slice(-128, -125), n).not.toBe('TAG'); expect(text, n).not.toMatch(/ID3|APETAG|LYRICS|ftyp|moov/); expect(b.length, n).toBeLessThan(40_000); }
  });
  it('a line without its file stays a caption; a file that fails to come does not stop the scene', async () => {
    const { voices, laid } = await withRecordings(new Voices(), async (k) => { if (k === 'grishka-1') throw new Error('no network'); return two(k); });
    expect(laid).toEqual(['grishka-3', 'kutuzov-1']); expect(voices.of('kutuzov-1').len).toBeCloseTo(1.66, 3); expect(voices.of('grishka-1').len).toBe(LINES['grishka-1'].len); expect(voices.recorded('grishka-1')).toBe(false);
  });
  it('the clock goes by the recordings: the answer waits for the question, the gesture for «Коней»', async () => {
    const { voices } = await withRecordings(new Voices(), two), T = times(voices);
    expect(T.asked - T.ask).toBeCloseTo(1.66, 3); expect(T.answered - T.answer).toBeCloseTo(2.13, 3); expect(Math.abs(T.second - T.answer - 0.95)).toBeLessThan(0.05);
    expect(cues(voices.of('kutuzov-1'), voices.of('grishka-3'))).toEqual(T); const bare = new Voices(); expect(cues(bare.of('kutuzov-1'), bare.of('grishka-3'))).toEqual(times(bare));
  });
  it('the mouth is open in the words and shut between them and after', async () => {
    const { voices } = await withRecordings(new Voices(), two), g = voices.of('grishka-3'); expect(g.open(0.4)).toBeGreaterThan(0.6); expect(g.open(0.9)).toBeLessThan(0.08); expect(g.open(1.5)).toBeGreaterThan(0.6); expect(g.open(2.2)).toBe(0);
  });
  it('the caption stands on the screen as long as the phrase sounds', async () => {
    const { voices } = await withRecordings(new Voices(), two), T = times(voices), show = (t: number): string | undefined => Meeting.prototype.caption.call({ T } as unknown as Meeting, t)?.key;
    for (let t = T.ask; t <= T.asked; t += 0.05) expect(show(t)).toBe('kutuzov-1'); for (let t = T.answer; t <= T.answered; t += 0.05) expect(show(t)).toBe('grishka-3'); expect(show(T.ask - 0.05)).toBeUndefined(); expect(show(T.answer - 0.1)).toBeUndefined(); expect(show(T.answered + 0.5)).toBeUndefined();
  });
});
