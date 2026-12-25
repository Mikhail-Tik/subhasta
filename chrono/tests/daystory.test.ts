/* «Рассказ дня» (C-32): the day of Borodino told as pictures from place to place. Each picture names its source and page, is short
   enough for the eye, and says honestly how it stands to the field: a link a source gives, the same day, or an echo later. */
import { describe, expect, it } from 'vitest';
import { DAY_STORIES, storyOf } from '../src/data/eras/1812/daystory';

describe('рассказ дня', () => {
  it.each([['borodino', '1812-09-07'], ['moscow', '1812-09-14'], ['berezina', '1812-11-28'], ['austerlitz', '1805-12-02'], ['paris', '1814-03-31'], ['maloyaroslavets', '1812-10-24'], ['leipzig', '1813-10-18']])('%s: пять–семь картин и второй слой, у каждой источник, страница и место', (chapter, day) => {
    const s = storyOf(chapter, day)!;
    expect(s).toBeTruthy();
    expect(s.stops.length).toBeGreaterThanOrEqual(5);
    expect(s.stops.length).toBeLessThanOrEqual(7);
    const ids = new Set(s.sources.map((x) => x.id));
    for (const st of [...s.stops, ...s.more]) {
      expect(ids.has(st.source), st.id).toBe(true);
      expect(st.page.length, st.id).toBeGreaterThan(3);
      expect(st.line.length, st.id).toBeLessThanOrEqual(170);
      expect(Math.abs(st.lat) <= 90 && Math.abs(st.lng) <= 180, st.id).toBe(true);
      expect(st.day, st.id).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(['link', 'same-day', 'echo']).toContain(st.tie.kind);
      /* quote marks around foreign words carry the editors' translation mark */
      if (/[«“][^»”]*[A-Za-z]{4}/.test(st.words)) expect(st.words, st.id).toMatch(/перевод редакции/);
    }
    /* the pictures go in the order of the day; a picture of another day says so in its «when» */
    const days = s.stops.map((x) => x.day);
    expect([...days].sort()).toEqual(days);
    for (const st of s.stops) if (st.day !== s.day) expect(st.when, st.id).toMatch(/накануне|через|на другой день|за /);
  });
  it('a story tells only a day it names, and every source has an archive address', () => {
    for (const s of DAY_STORIES) {
      for (const src of s.sources) expect(src.url, src.id).toMatch(/^https:\/\/archive\.org\/details\//);
      expect(storyOf(s.chapterId, '1700-01-01')).toBeNull();
    }
  });
});

describe('рассказ дня как фильм', () => {
  it('настоящая связь рисуется линией с подписью; у «в тот же день» линии нет', () => {
    for (const s of DAY_STORIES) for (const st of s.stops) {
      if (st.paths?.length) { expect(st.tie.kind, st.id).toBe('link'); for (const p of st.paths) expect(p.label.length, st.id).toBeGreaterThan(5); }
      if (st.tie.kind === 'same-day') expect(st.paths ?? [], st.id).toEqual([]);
      if (st.picture) expect(st.picture.caption, st.id).toMatch(/\d{4}/);   // a picture says what it is and when it was made
    }
    expect(storyOf('borodino', '1812-09-07')!.stops.filter((x) => x.paths?.length).length).toBeGreaterThanOrEqual(3);
  });
});
