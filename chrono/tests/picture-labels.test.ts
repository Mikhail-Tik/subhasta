/* Подписи картин 1812 года (C-12): дата по-русски, без латиницы и квадратных скобок; автор книжки не выдаётся за автора гравюры;
   в главе «Тарутино» нет картин 1813 года и других стран; права коротко и по-русски, «No Copyright – United States» — как есть. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { shortLic } from '../src/ui/pictures';

interface Pic { key: string; beat?: string; date?: string; year?: number; author?: string; lic: string }
const file = JSON.parse(readFileSync(join(__dirname, '..', '..', 'docs', 'img', 'relief', 'field', 'pictures-war-1812.json'), 'utf8')) as {
  chapters: Record<string, Pic[]>; beats: Record<string, Pic[]>;
};
const all = [...Object.values(file.chapters), ...Object.values(file.beats)].flat();

describe('подписи картин', () => {
  it('дата по-русски', () => {
    expect(all.filter((p) => /[A-Za-z[\]]/.test(p.date ?? '')).map((p) => `${p.key}: ${p.date}`)).toEqual([]);
  });
  it('автор не умер раньше, чем сделан лист', () => {
    const bad = all.filter((p) => { const d = /\d{4}[–-](\d{4})/.exec(p.author ?? ''); return !!d && !!p.year && Number(d[1]) < p.year - 1; });
    expect(bad.map((p) => `${p.key}: ${p.author} · ${p.year}`)).toEqual([]);
  });
  it('в «Тарутине» — только картины о 1812 годе', () => {
    /* a scene's own picture (N-6, `beat`) is the scene lane's pick: the Cossack bivouac of 1813 stands for the Tarutino camp there */
    expect((file.chapters.tarutino ?? []).filter((p) => !p.beat && /1813|holland|bergen/i.test(p.key)).map((p) => p.key)).toEqual([]);
    expect((file.chapters.tarutino ?? []).filter((p) => /holland|bergen/i.test(p.key)).map((p) => p.key)).toEqual([]);
  });
  it('права коротко и по-русски', () => {
    expect(shortLic('No Copyright - United States')).toBe('без авторских прав в США');
    for (const p of all) expect(shortLic(p.lic), p.key).not.toMatch(/[a-z]{4}/i);
  });
});
