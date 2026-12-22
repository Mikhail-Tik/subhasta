/* Реестр прав (C-9): каждое изображение, которое показывает ChronoGlobe или сайт, есть в реестре `data/research/rights/registry.json`
   со строкой прав учреждения, и эта строка — открытая форма; `LICENSES.md` называет группы изображений и ведёт к реестру.
   Реестр пишет `tools/rights_registry.py`; после нового изображения его надо перезапустить. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');
const IMG = /\.(jpe?g|png|webp|avif|gif)$/i;
const stem = (p: string): string => p.split('/').pop()!.replace(/\.[^.]+$/, '');
const isDir = (p: string): boolean => { try { readdirSync(p); return true; } catch { return false; } };
const reg = JSON.parse(readFileSync(join(ROOT, 'data', 'research', 'rights', 'registry.json'), 'utf8')) as {
  pictures: { key: string; file?: string; rights?: string; status: string }[];
};
const known = new Set(reg.pictures.flatMap((r) => [r.key, ...(r.file ? [stem(r.file)] : [])]));

function images(dir: string, deep: boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (!IMG.test(f) && f !== 'node_modules' && isDir(p)) return deep ? images(p, deep) : [];
    return IMG.test(f) ? [p] : [];
  });
}

describe('реестр прав', () => {
  it('каждое изображение сборки есть в реестре', () => {
    const shown = [
      ...images(join(ROOT, 'chrono', 'src'), true),                       // портреты полки чтения и всё, что вшивается в сборку
      ...images(join(ROOT, 'docs', 'img', 'relief', 'archive'), false),  // архивные листы уроков на земле
      ...images(join(ROOT, 'docs', 'img', 'v35'), false),                // картины музеев (миниатюры `t/` — те же ключи)
    ];
    expect(shown.length).toBeGreaterThan(150);
    expect(shown.filter((p) => !known.has(stem(p))).map((p) => p.slice(ROOT.length + 1))).toEqual([]);
  });
  it('у каждой записи открытая строка прав учреждения', () => {
    expect(reg.pictures.filter((r) => r.status !== 'open' || !r.rights).map((r) => r.key)).toEqual([]);
  });
  it('LICENSES.md называет изображения и ведёт к реестру', () => {
    const lic = readFileSync(join(ROOT, 'chrono', 'LICENSES.md'), 'utf8');
    for (const w of ['REGISTRY.md', 'Прокудина-Горского', 'Вороновск', 'Национальная галерея искусства', 'No Copyright', 'CC BY'])
      expect(lic, w).toContain(w);
  });
});
