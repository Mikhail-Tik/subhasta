/* The song of a scene (field3d/room/song.ts, board V-1): what is sung is what is printed, every voice has its place, and an old recording never passes for a
   sound of the scene. */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { airOver, inRound, lineAt, singing, voiced, type SongFile } from '../src/field3d/room/song';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { checkScene } from '../src/core/sandbox';

const root = join(__dirname, '..', '..'), read = <T,>(...p: string[]): T => JSON.parse(readFileSync(join(root, ...p), 'utf8')) as T;
const scenes = await Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
const sung = scenes.filter((s) => s.song);

describe('the round of a song', () => {
  const song = { seconds: 100, lines: [{ who: 'tenor', when: [10, 20] as [number, number], text: 'а' }, { who: 'choir', when: [20, 30] as [number, number], text: 'б' }] };
  it('goes round with a rest', () => {
    expect(inRound(-3, song, 20)).toEqual({ round: 0, at: 0 });
    expect(inRound(110, song, 20)).toEqual({ round: 0, at: 110 });
    expect(inRound(125, song, 20)).toEqual({ round: 1, at: 5 });
  });
  it('gives the line that is heard', () => {
    expect(lineAt(song, 5)).toBeNull();
    expect(lineAt(song, 12)?.text).toBe('а');
    expect(lineAt(song, 25)?.who).toBe('choir');
  });
  it('draws a singer in before the first word and lets go after the last, without a jump', () => {
    expect(voiced(song, 5, ['choir'])).toBe(0);
    expect(voiced(song, 25, ['choir'])).toBe(1);
    expect(voiced(song, 20, ['tenor', 'choir'])).toBe(1);
    let was = 0;
    for (let t = 0; t < 40; t += 1 / 60) { const k = voiced(song, t, ['tenor', 'choir']); expect(Math.abs(k - was)).toBeLessThan(0.05); was = k; }
  });
  it('is duller from afar, and nobody sings where nothing is heard', () => {
    expect(airOver(2)).toBeGreaterThan(9000);
    expect(airOver(20)).toBeGreaterThan(airOver(60));
    expect(airOver(4000)).toBe(700);
    expect(singing('tenor')).toBe(0);
  });
});

describe('the songs of the scenes', () => {
  it('there is one, and it passes the check of a release', () => {
    expect(sung.map((s) => s.id)).toContain('khodynka-1896');
    for (const s of sung) expect(checkScene(s, 'release').filter((i) => /song|recording/.test(i.where))).toEqual([]);
  });
  it('every voice is in the files, and the files are in their budget', () => {
    for (const s of sung) {
      const dir = join('docs', 'audio', s.song!.dir), f = read<SongFile>(dir, 'song.json');
      for (const p of s.song!.players) expect(f.parts[p.part], p.part).toBeTruthy();
      const names = [...new Set(Object.values(f.parts).map((p) => p.file))], kb = names.reduce((a, n) => a + readFileSync(join(root, dir, n)).length / 1024, 0);
      expect(kb).toBeLessThan(3600);                      /* a song waits for «Звук», and still must come over a weak line */
      expect(f.lines.every((l) => l.when[1] > l.when[0] && l.when[1] <= f.seconds)).toBe(true);
      expect(s.sound.length).toBeGreaterThan(0);
    }
  });
  it('an old recording is there, with its place, its year and its terms', () => {
    for (const s of scenes) for (const r of s.recordings ?? []) {
      expect(existsSync(join(root, 'docs', 'audio', r.file)), r.file).toBe(true);
      expect(r.where).toMatch(/\d{4}/);
      expect(r.rights.length).toBeGreaterThan(20);
      /* it is not one of the voices of the scene */
      expect(s.song?.players.some((p) => r.file.includes(p.part))).toBeFalsy();
    }
  });
});

describe('the notes copied from the page (data/research/v93)', () => {
  const kama = read<{ voices: Record<string, string[]>; text: { lead: string; choir: string }[] }>('data', 'research', 'v93', 'kama.json');
  const long = (line: string): number => line.split(/\s+/).filter((x) => x && x !== '|' && x !== '/').reduce((a, x) => a + (x[0] === 'z' ? Number(x.slice(1)) : x.split(':').at(-1)!.split(',').reduce((b, n) => b + Number(n.slice(2).replace('^', '')), 0)), 0);
  it('the three voices are of one length in every verse', () => {
    for (let k = 0; k < 4; k++) expect(new Set(['I', 'II', 'III'].map((v) => long(kama.voices[v]![k]!))).size).toBe(1);
  });
  it('the words on the screen are the words of the page', () => {
    const f = read<SongFile>('docs', 'audio', 'khodynka-1896', 'song.json');
    expect(f.lines.map((l) => l.text)).toEqual(kama.text.flatMap((v) => [v.lead, v.choir]));
  });
});

describe('the notes copied for the next scenes', () => {
  it.each(['gimn', 'spasi'])('%s: every bar of every voice is full, and the page is named', (id) => {
    const n = read<{ bar: number; pickup?: number; source: { book: string; pages: string; url: string }; rights: string; voices: Record<string, string[]> }>('data', 'research', 'v93', `${id}.json`);
    expect(n.source.pages.length).toBeGreaterThan(2);
    expect(n.rights.length).toBeGreaterThan(20);
    for (const [voice, parts] of Object.entries(n.voices)) for (const part of parts) part.split('|').forEach((bar, k) => {
      const long = bar.trim().split(/\s+/).reduce((a, tok) => a + (/^z[\d.]+$/.test(tok) ? Number(tok.slice(1))
        : tok.split(':').at(-1)!.split(',').reduce((b, note) => b + Number(/^[A-G][#=]?\d([\d.]+)$/.exec(note)?.[1] ?? NaN), 0)), 0);
      expect(long, `${voice}, ${k + 1}`).toBe(k === 0 && n.pickup ? n.pickup : n.bar);
    });
  });
});
