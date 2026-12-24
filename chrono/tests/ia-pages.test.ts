/* tools/ia_pages_revolution.py reads the printed page of a scanned leaf from the book itself, not from the archive's page_numbers.json:
   in part 2 of Mikhailovsky-Danilevsky (1840) the archive reads the header «323» as 523 and every page from 300 on is 200 too high,
   so a quotation was cited on a page that does not exist (C-27). A small book made up here has the same faults. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tool = join(__dirname, '..', '..', 'tools', 'ia_pages_revolution.py');
let python = true;
try { execFileSync('python3', ['--version']); } catch { python = false; }

/** sixty leaves of pages 290–349, a plate with no number after leaf 29; recognition reads 3 as 5 in most headers from 300 on */
function book(): { text: string; index: [number, number][]; numbers: { leafNum: number; pageNumber: string }[] } {
  let text = '';
  const index: [number, number][] = [], numbers: { leafNum: number; pageNumber: string }[] = [];
  for (let l = 0; l < 61; l++) {
    const page = l < 30 ? 290 + l : l === 30 ? null : 289 + l;
    let header = page === null ? '' : String(page);
    if (page !== null && page >= 300 && l % 7 !== 0) header = '5' + header.slice(1);   // «323» read as 523
    if (l === 12) header = '8';                                                         // a header read as nothing like itself
    if (l === 44) header = '5958';
    const body = `${header}\nтекст листа ${l}, слово${l}\n`;
    index.push([text.length, text.length + body.length]);
    text += body;
    // the archive lays its numbers out from the misread headers
    if (page !== null) numbers.push({ leafNum: l, pageNumber: page >= 300 ? String(page + 200) : String(page) });
  }
  return { text, index, numbers };
}

describe.skipIf(!python)('the page of a scanned leaf', () => {
  let cache = '';
  const run = (...args: string[]): string => String(execFileSync('python3', ['-I', tool, 'fixture', ...args], { env: { ...process.env, IA_CACHE: cache } }));
  beforeAll(() => {
    cache = mkdtempSync(join(tmpdir(), 'ia-pages-'));
    const dir = join(cache, 'fixture'), b = book();
    mkdirSync(dir);
    writeFileSync(join(dir, 'search.txt.gz'), gzipSync(b.text));
    writeFileSync(join(dir, 'index.json.gz'), gzipSync(JSON.stringify(b.index)));
    writeFileSync(join(dir, 'pages.json'), JSON.stringify({ pages: b.numbers }));
  });
  afterAll(() => { if (cache) rmSync(cache, { recursive: true, force: true }); });

  it('reads the page from the run of the book, past the plate, and names the archive number it does not take', () => {
    expect(run('leaf', '40')).toMatch(/^leaf 40 · printed 329 \(у архива 529\)/);
    expect(run('leaf', '20')).toMatch(/^leaf 20 · printed 310 \(у архива 510\)/);
    expect(run('leaf', '5')).toMatch(/^leaf 5 · printed 295\n/);
  });
  it('gives a leaf whose header is unreadable its place in the run', () => {
    expect(run('leaf', '12')).toMatch(/^leaf 12 · printed 302 /);
    expect(run('leaf', '44')).toMatch(/^leaf 44 · printed 333 /);
  });
  it('finds a page by the number printed on it, not by the archive\'s', () => {
    expect(run('page', '329')).toMatch(/^leaf 40 · printed 329/);
    expect(run('find', 'слово40')).toMatch(/^leaf 40 · printed 329/);
  });
  it('lists the leaves where the archive differs', () => {
    const out = run('check');
    expect(out).toContain('leaf 40 · printed 329 (у архива 529)');
    expect(out).toMatch(/50 of 61 leaves differ from the archive/);
  });
});
