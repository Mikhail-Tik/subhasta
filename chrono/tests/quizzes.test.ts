/* «Ставка главнокомандующего» in every chapter (BOARD N-2, C-13): each chapter of 1789–1815 asks one to three questions of its own —
   a decision its scenes record. The right answer is what was decided; every wrong answer shows the real course (CLAUDE.md §8: no
   alternative history); the question rests on the scenes' own records (V or S). The chapter's questions take its last pauses, the
   last at the chapter's end, and each asks only about what the film has shown by then. */
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { checkEra } from '../src/core/validate';
import { loadEra } from '../src/core/load';
import { pausesOf } from '../src/core/pauses';

const verdict = checkEra(era1812);
const ix = loadEra(era1812), pauses = pausesOf(ix);
const key = (p: { sourceId: string; citationDetail: string }): string => `${p.sourceId}|${p.citationDetail}`;

describe('the chapters\' own questions', () => {
  it('are in every chapter of the epoch, one to three, each a commander\'s choice with one right answer', () => {
    expect(verdict.errors).toEqual([]);
    expect(ix.chapters.length).toBe(16);
    for (const c of ix.chapters) {
      expect(c.quizzes.length, c.id).toBeGreaterThanOrEqual(1);
      expect(c.quizzes.length, c.id).toBeLessThanOrEqual(3);
      for (const q of c.quizzes) {
        expect(q.type).toBe('commander-choice');
        if (q.type !== 'commander-choice') continue;
        expect(q.options.filter((o) => o.isCorrect).length).toBe(1);
        expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
        for (const o of q.options) if (!o.isCorrect) expect(o.consequenceCaption).toBe(q.explanation);
        expect(q.provenance.every((p) => p.certainty === 'V' || p.certainty === 'S')).toBe(true);
      }
    }
    expect(ix.pkg.quizLabels?.['commander-choice']).toBe('Ставка главнокомандующего');
  });

  it('N-9: every chapter of 1812 asks two or three — not one question per chapter', () => {
    const core = ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina'];
    for (const id of core) expect(ix.chapters.find((c) => c.id === id)!.quizzes.length, id).toBeGreaterThanOrEqual(2);
  });

  it('rest on the records of the chapter\'s own scenes, nothing new', () => {
    for (const c of ix.chapters) {
      const scenes = new Set(c.narrativeBeats.flatMap((b) => b.provenance.map(key)));
      const before = new Set(ix.chapters.slice(0, ix.chapters.indexOf(c) + 1).flatMap((x) => x.narrativeBeats.flatMap((b) => b.provenance.map(key))));
      for (const q of c.quizzes) {
        expect(q.provenance.some((p) => scenes.has(key(p))), q.id).toBe(true);
        for (const p of q.provenance) expect(before.has(key(p)), `${q.id}: ${key(p)}`).toBe(true);
      }
    }
  });

  it('come up in the film: at the end of every chapter but the last, and each only after the scenes it rests on', () => {
    const mine = pauses.filter((p) => p.kind === 'commander');
    expect(mine.length).toBe(ix.chapters.reduce((n, c) => n + c.quizzes.length, 0));
    for (const c of ix.chapters.slice(0, -1)) {
      const end = pauses.find((p) => p.chapterEnd && ix.beats[p.afterBeat]!.chapter.id === c.id)!;
      expect(end.kind, c.id).toBe('commander');
      expect(end.about).toEqual({ kind: 'chapter', id: c.id });
    }
    for (const p of mine) {
      const shown = new Set(ix.beats.slice(0, p.afterBeat + 1).flatMap((b) => b.beat.provenance.map(key)));
      for (const v of p.quiz.provenance) expect(shown.has(key(v)), `${p.id}: ${key(v)}`).toBe(true);
      expect(p.answer.text).toBe(p.quiz.explanation);
      expect(p.mechanic).toBe('Ставка главнокомандующего');
    }
  });
});
