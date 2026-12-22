/* The scene's own picture one touch from the film (board A-8): the scene's name as the file of pictures writes it, and every
   picture given to a scene meets a scene of its chapter. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { MuseumPicture } from '../src/core/pictures';
import { sceneArtIndex, sceneIdOf } from '../src/ui/sceneart';

const root = join(__dirname, '..');
const file = JSON.parse(readFileSync(join(root, '..', 'docs', 'img', 'relief', 'field', 'pictures-war-1812.json'), 'utf8')) as { chapters: Record<string, MuseumPicture[]> };
const dir = join(root, 'src', 'data', 'eras', '1812', 'chapters');
const chapters = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as {
  id: string; narrativeBeats: { date?: { start: string; time?: string } }[] });

describe('the scene\'s picture', () => {
  it('names a scene as the file does', () => {
    expect(sceneIdOf('neman', { start: '1812-06-24', time: '05:00' })).toBe('neman@1812-06-24T05:00');
    expect(sceneIdOf('neman', { start: '1812-06-28' })).toBe('neman@1812-06-28');
    expect(sceneIdOf('neman', undefined)).toBeNull();
  });
  it('finds the picture of the scene, and none for a scene without one', () => {
    const list = [{ key: 'a' }, { key: 'b', beat: 'x@1' }, { key: 'c', beat: 'x@2' }] as MuseumPicture[];
    expect(sceneArtIndex(list, 'x@2')).toBe(2);
    expect(sceneArtIndex(list, 'x@3')).toBe(-1);
    expect(sceneArtIndex(list, null)).toBe(-1);
  });
  it('every picture given to a scene meets a scene of its own chapter', () => {
    let n = 0;
    for (const c of chapters) {
      const ids = new Set(c.narrativeBeats.map((b) => sceneIdOf(c.id, b.date)));
      for (const p of file.chapters[c.id] ?? []) if (p.beat?.startsWith(`${c.id}@`)) { n++; expect(ids.has(p.beat), p.beat).toBe(true); }
    }
    expect(n).toBeGreaterThan(30);
  });
});
