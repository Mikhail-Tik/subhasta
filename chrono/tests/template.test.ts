/* The era template: the skeleton tools/new_era.py writes is a draft the engine reads and a release it refuses. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { graphOf } from '../src/core/links';
import { loadEra } from '../src/core/load';
import { pausesOf } from '../src/core/pauses';
import { sampleFrame } from '../src/core/frame';
import { checkEra } from '../src/core/validate';

const tool = join(__dirname, '..', '..', 'tools', 'new_era.py');
let python = true;
try { execFileSync('python3', ['--version']); } catch { python = false; }

describe.skipIf(!python)('the era template', () => {
  it('writes a skeleton that passes as a draft, plays, and cannot be released', () => {
    const dir = mkdtempSync(join(tmpdir(), 'chrono-era-'));
    try {
      execFileSync('python3', [tool, 'decembrists-1825', 'Декабристы', '--start', '1825-12-26', '--end', '1826-07-25', '--place', 'Петербург', '59.94', '30.31', '--out', dir]);
      const j = (f: string): unknown => JSON.parse(readFileSync(join(dir, f), 'utf8'));
      const lessons = j('lessons.json') as { lessons: unknown[]; fires: unknown[]; archive: unknown[] };
      const pkg = {
        ...(j('era.json') as object), sources: j('sources.json'), regions: j('regions.json'), synchrony: j('synchrony.json'), artworks: j('artworks.json'), vectors: [],
        chapters: [j('chapters/01-chapter-1.json')], people: j('people.json'), forces: j('forces.json'), battles: j('battles.json'), chronicle: j('chronicle.json'), ...lessons,
      };
      expect(existsSync(join(dir, 'index.ts'))).toBe(true);
      const draft = checkEra(pkg, { release: false });
      expect(draft.errors).toEqual([]);
      expect(draft.warnings.some((w) => /не сверено/.test(w))).toBe(true);
      /* a skeleton holds no fact: the release check stops it */
      expect(checkEra(pkg, { release: true }).errors.length).toBeGreaterThan(0);
      expect(draft.marks.V + draft.marks.S).toBe(0);
      /* the engine, «Связи» and the questions read it without knowing it */
      const ix = loadEra(pkg);
      expect(sampleFrame(ix, 0).when).toBe('14 (26) декабря 1825');
      expect(graphOf(ix.pkg).entities.has('chapter:chapter-1')).toBe(true);
      expect(pausesOf(ix)).toEqual([]);
      /* the end of the project's frame is kept */
      expect(() => execFileSync('python3', [tool, 'x', 'X', '--start', '2023-01-01', '--end', '2023-02-01', '--out', join(dir, 'late')], { stdio: 'pipe' })).toThrow();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
