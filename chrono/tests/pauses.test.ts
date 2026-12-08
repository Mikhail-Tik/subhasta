/* The questions between the scenes: made from the cartridge's records, the same every time, never asking ahead of the film. */
import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { award, judgeTouch, newScore, pauseBetween, pausesOf } from '../src/core/pauses';
import { checkEra } from '../src/core/validate';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812), pauses = pausesOf(ix);

describe('pauses: questions from the records', () => {
  it('asks one question after each scene but the last, of all four kinds, between the scenes', () => {
    expect(pauses.length).toBe(ix.beats.length - 1);
    expect(new Set(pauses.map((p) => p.kind)).size).toBe(4);
    for (const p of pauses) {
      const a = ix.beats[p.afterBeat]!, b = ix.beats[p.afterBeat + 1]!;
      expect(p.t).toBeGreaterThan(a.t); expect(p.t).toBeLessThan(b.t);
    }
    expect(pauses.filter((p) => p.chapterEnd).length).toBe(ix.chapters.length - 1);
  });

  it('is the same on a second reading of the cartridge', () => {
    const again = pausesOf(loadEra(JSON.parse(JSON.stringify(era1812))));
    expect(again.map((p) => [p.id, p.quiz])).toEqual(pauses.map((p) => [p.id, p.quiz]));
  });

  it('passes the cartridge\'s own check as quizzes of the schema, each with one right answer and a source', () => {
    const pkg = JSON.parse(JSON.stringify(era1812)) as { chapters: { id: string; quizzes: unknown[] }[] };
    for (const p of pauses) pkg.chapters.find((c) => c.id === ix.beats[p.afterBeat]!.chapter.id)!.quizzes.push(p.quiz);
    const before = checkEra(era1812, { release: false }).errors, after = checkEra(pkg, { release: false }).errors;
    expect(after).toEqual(before);
    for (const p of pauses) {
      expect(p.quiz.provenance.length).toBeGreaterThan(0);
      expect(p.answer.provenance.length).toBeGreaterThan(0);
      for (const v of p.answer.provenance) expect(ix.source(v.sourceId)).toBeDefined();
      if ('options' in p.quiz) {
        expect(p.quiz.options.filter((o) => o.isCorrect).length).toBe(1);
        expect(new Set(p.quiz.options.map((o) => o.text)).size).toBe(p.quiz.options.length);
        /* a wrong choice shows what really happened, never another history */
        for (const o of p.quiz.options) if (!o.isCorrect) expect(o.consequenceCaption).toBe(p.answer.text);
      }
    }
  });

  it('takes every answer from a record: the stop, the excerpt, the event', () => {
    for (const p of pauses) {
      const day = Math.floor(ix.beats[p.afterBeat]!.day);
      if (p.kind === 'who-where' && 'options' in p.quiz) {
        const person = ix.people.get(p.about.id)!, right = p.quiz.options.find((o) => o.isCorrect)!.text;
        const stop = person.stops!.find((s) => s.place.name === right && isoToJdn(s.from) <= day && day <= isoToJdn(s.to ?? s.from));
        expect(stop, p.id).toBeDefined();
        expect(p.quiz.provenance[0]).toEqual(stop!.provenance);
      }
      if (p.kind === 'whose-words' && p.quiz.type === 'archive-detective') {
        const n = ix.nodes.get(p.quiz.nodeId)!;
        expect(n.excerpt!.text.startsWith(p.quote!.replace(/…$/, ''))).toBe(true);
        expect(n.excerpt!.speaker!.startsWith(p.quiz.options.find((o) => o.isCorrect)!.text)).toBe(true);
        expect(n.provenance.citationDetail).toMatch(/\d/);     // an edition's page, number or leaf
        expect(ix.chapters.findIndex((c) => c.id === n.chapterId)).toBeLessThanOrEqual(ix.beats[p.afterBeat]!.chapterIndex);
      }
      if (p.kind === 'on-the-map' && p.quiz.type === 'geo-sniper') {
        const e = ix.chronicle.find((x) => x.id === p.about.id)!;
        expect(p.quiz.targetCoord).toEqual({ lat: e.place!.coord.lat, lng: e.place!.coord.lng });
        expect(isoToJdn(e.date.start)).toBeLessThanOrEqual(day);
        expect(judgeTouch(p.quiz, e.place!.coord).right).toBe(true);
        expect(judgeTouch(p.quiz, { lat: e.place!.coord.lat + 3, lng: e.place!.coord.lng }).right).toBe(false);
      }
      if (p.kind === 'which-first' && 'options' in p.quiz) {
        const [a, b] = p.quiz.options.map((o) => ix.chronicle.find((e) => e.title === o.text)!);
        const first = p.quiz.options[0]!.isCorrect ? a! : b!, second = p.quiz.options[0]!.isCorrect ? b! : a!;
        expect(isoToJdn(first.date.start)).toBeLessThan(isoToJdn(second.date.start));
        expect(isoToJdn(second.date.start)).toBeLessThanOrEqual(day);
      }
    }
  });

  it('comes up once as the film plays through its moment, and keeps the score of two teams at one screen', () => {
    const p = pauses[0]!;
    expect(pauseBetween(pauses, p.t - 0.001, p.t + 0.001)).toBe(p);
    expect(pauseBetween(pauses, p.t, p.t + 1e-4)).toBeNull();
    expect(pauseBetween(pauses, 0, 1, (x) => x.chapterEnd)?.chapterEnd).toBe(true);
    let s = newScore(2);
    s = award(s, 1000, true, 10, 20);            // A: right, half the time left
    expect(s.points).toEqual([1250, 0]); expect(s.turn).toBe(1);
    s = award(s, 1000, false, 5, 20);            // B: wrong
    s = award(s, 1000, true, 0, 20);             // A again: a run of two
    expect(s.points).toEqual([2350, 0]); expect(s.streak).toEqual([2, 0]);
  });
});
