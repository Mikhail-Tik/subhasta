/* BOARD AU-2: Tolstoy's own words in the sky: letter by letter, one at a time, only when the eyes are at rest. */
import { describe, expect, it } from 'vitest';
import { lidsOf, look } from '../src/austerlitz/look';
import { LINES, said, set, told } from '../src/austerlitz/lines';

describe("the book's lines in the sky", () => {
  it('are the words of the passage itself, cut only with an ellipsis, twelve words at the most', () => {
    for (const l of LINES) {
      const words = l.text.replace(/^…|…$/g, ''); expect(l.passage.includes(words)).toBe(true);
      expect(l.text.split(' ').length).toBeLessThanOrEqual(12);
      /* a phrase that breaks off in the book's middle says so */
      const i = l.passage.indexOf(words), before = l.passage.slice(0, i).trimEnd(), after = l.passage.slice(i + words.length);
      expect(before === '' || /[.!?»—]$/.test(before)).toBe(!l.text.startsWith('…'));
      expect(/[.!?]$/.test(words) || !/^[,]/.test(after) ? !l.text.endsWith('…') : l.text.endsWith('…')).toBe(true);
    }
  });
  it('come one at a time, with a pause longer than the line, and not before the quiet', () => {
    const m = LINES.filter((l) => !l.evening); expect(m[0]!.from).toBeGreaterThan(13);
    for (let i = 1; i < m.length; i++) expect(m[i]!.from - m[i - 1]!.to).toBeGreaterThan(m[i - 1]!.to - m[i - 1]!.from);
    for (let s = 0; s < 120; s += 5) expect(m.filter((l) => l.from >= s && l.from < s + 60).length).toBeLessThanOrEqual(4);
  });
  it('stand only while the eyes rest on the sky', () => {
    for (const l of LINES) if (!l.evening) for (let t = l.from + 0.6; t < l.to; t += 0.05) {
      const a = look(t, 0, 0, 16 / 9), b = look(t + 0.05, 0, 0, 16 / 9); expect(a.focus).toBe(0); expect(lidsOf(t)).toBeLessThan(0.3);
      expect(Math.hypot(...a.ahead.map((v, k) => v - b.ahead[k]!)) / 0.05).toBeLessThan(0.035);
    }
  });
  it('come softly and are gone in the end; shut lids and the other half of the day have none of the morning', () => {
    let last = 0;
    for (let t = 0; t < 130; t += 1 / 60) { const s = said(t, 0, 0, lidsOf(t)), v = s ? s.come * (1 - s.gone) : 0; expect(Math.abs(v - last)).toBeLessThan(0.03); last = v; }
    expect(last).toBe(0); expect(said(47, 1, 0, 0)).toBeNull(); expect(said(47, 0.6, 0, 1)).toBeNull(); expect(said(80, 1, 8, 0)!.line.evening).toBe(true);
  });
  it('fit a wide window and a phone held upright, with letters large enough to read', () => {
    for (const aspect of [16 / 9, 4 / 3, 1, 390 / 844]) for (const l of LINES) {
      const { rows, em } = set(l.text, aspect); expect(rows.join(' ')).toBe(l.text); expect(rows.length).toBeLessThanOrEqual(5);
      /* a letter of this face is 0.47 of an em wide on the average */
      expect(Math.max(...rows.map((r) => r.length)) * 0.47 * em / aspect).toBeLessThan(0.94);
      if (aspect < 0.5) expect(em * 844).toBeGreaterThan(36);
    }
  });
  it('is a thing in the sky: square to itself, and it stays there when the eyes move', () => {
    const s = said(17, 0, 0, 0)!, a = told(s, 17, 0, 16 / 9, [10, 4]), b = told(s, 17.05, 0, 16 / 9, [10, 4]), dot = (p: readonly number[], q: readonly number[]): number => p.reduce((n, v, i) => n + v * q[i]!, 0);
    for (const [p, q] of [[a.wordRight, a.wordUp], [a.wordRight, a.wordAhead], [a.wordUp, a.wordAhead]] as const) expect(Math.abs(dot(p, q))).toBeLessThan(1e-6);
    expect(Math.hypot(...a.wordAhead.map((v, i) => v - b.wordAhead[i]!))).toBeLessThan(2e-4);
  });
});
