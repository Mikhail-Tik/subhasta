/* The chapters' pictures from museums and libraries (core/pictures.ts, ui/pictures.ts; the layer
   docs/img/relief/field/pictures-war-1812.json, written by tools/wire_pics_1812.py): every picture names its institution's page and
   its rights line, every file lies beside the page and is a web copy (at most 2000 px, a light file), every chapter named is the
   cartridge's, and a malformed row is not shown. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { picturesOf, sane, titleOf, type MuseumPicture, type PictureFile } from '../src/core/pictures';
import { shortLic } from '../src/ui/pictures';
import { RELIEF } from './relief';

const path = join(RELIEF, 'field/pictures-war-1812.json');
const raw: unknown = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
const file = sane(raw);
const CH = join(__dirname, '..', 'src', 'data', 'eras', '1812', 'chapters');
const chapterIds = new Set(readdirSync(CH).filter((f) => f.endsWith('.json')).map((f) => (JSON.parse(readFileSync(join(CH, f), 'utf8')) as { id: string }).id));
const OPEN = /public domain|publicdomain|\bcc0\b|no known restrictions|unaware of any copyright|no copyright|not in copyright|free to use and reuse|creativecommons\.org\/licenses\/by(-sa)?\/|\bcc by(-sa)?\b|believes that this item is in the public domain/i;
const BAD = /\bnc\b|non-?commercial|\bnd\b|no-?deriv|(?<!not )in copyright|all rights reserved|not evaluated|wikipedia|wikimedia/i;

describe.runIf(!!raw)('pictures of the chapters', () => {
  const all: MuseumPicture[] = file ? [...Object.values(file.chapters), ...Object.values(file.beats)].flat() : [];
  it('the file is well formed, and nothing in it is dropped by the check', () => {
    expect(file).not.toBeNull();
    const rows = [...Object.values((raw as PictureFile).chapters), ...Object.values((raw as PictureFile).beats)].flat();
    expect(all.length).toBe(rows.length);
  });
  it('every chapter named is the cartridge’s', () => {
    for (const id of Object.keys(file!.chapters)) expect(chapterIds.has(id), id).toBe(true);
  });
  it('every picture: its institution’s page, an open rights line, no Wikipedia', () => {
    for (const p of all) {
      expect(p.page, p.key).toMatch(/^https:\/\//);
      expect(p.page, p.key).not.toMatch(/wiki/);
      expect(OPEN.test(p.lic), `${p.key}: ${p.lic}`).toBe(true);
      expect(BAD.test(p.lic), `${p.key}: ${p.lic}`).toBe(false);
      expect(p.inst.ru || p.inst.en, p.key).toBeTruthy();
      expect(titleOf(p), p.key).toBeTruthy();
    }
  });
  it('every file lies beside the page, a web copy of at most 2000 px and 2.2 MB, with its thumbnail', () => {
    for (const p of all) {
      const f = join(RELIEF, p.src), t = join(RELIEF, p.th ?? p.src);
      expect(existsSync(f), p.src).toBe(true);
      expect(existsSync(t), p.th).toBe(true);
      expect(readFileSync(f).byteLength, p.src).toBeLessThanOrEqual(2.2 * 1024 * 1024);
      expect(Math.max(p.w ?? 0, p.h ?? 0), p.key).toBeLessThanOrEqual(2000);
      expect(Math.max(p.w ?? 0, p.h ?? 0), p.key).toBeGreaterThanOrEqual(1000);
    }
  });
  it('a chapter’s list holds no picture twice', () => {
    for (const [id, list] of Object.entries(file!.chapters)) expect(new Set(list.map((p) => p.key)).size, id).toBe(list.length);
  });
});

describe('the reading of the file', () => {
  const p = (o: Partial<MuseumPicture>): MuseumPicture => ({ key: 'k', src: '../v35/k.jpg', page: 'https://example.org/o/1', inst: { en: 'X' }, lic: 'CC0', ...o });
  it('a row without its page, its rights or with an outside file is not shown', () => {
    const f = sane({ chapters: { a: [p({}), p({ key: 'b', page: 'http://x' }), p({ key: 'c', lic: '' }), p({ key: 'd', src: 'https://evil/x.jpg' })] }, beats: {} });
    expect(f!.chapters['a']!.map((q) => q.key)).toEqual(['k']);
    expect(sane({ chapters: {}, beats: {} })).toBeNull();
    expect(sane('nonsense')).toBeNull();
  });
  it('a chapter’s pictures come before its events’, and none twice', () => {
    const f: PictureFile = { chapters: { a: [p({ key: '1' }), p({ key: '2' })] }, beats: { e: [p({ key: '2' }), p({ key: '3' })] } };
    expect(picturesOf(f, 'a', ['e']).map((q) => q.key)).toEqual(['1', '2', '3']);
    expect(picturesOf(null, 'a')).toEqual([]);
  });
  it('the label shortens the rights line, the full line stays under «Источник»', () => {
    expect(shortLic('CC0 (The Met Open Access)')).toBe('CC0');
    expect(shortLic('No known restrictions on publication.')).toBe('без известных ограничений');
    expect(shortLic('CC BY 3.0 (Europeana: http://creativecommons.org/licenses/by/3.0/)')).toBe('CC BY');
  });
});
