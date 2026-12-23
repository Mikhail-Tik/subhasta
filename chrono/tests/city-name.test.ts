/* A 1:1 scene in the capital on the Neva calls it by the name it had in the scene's year (board A-16):
   Петербург until 18 (31) August 1914, Петроград until 26 January 1924, Ленинград after. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

const NEVA = /^(Санкт-)?Петербург|^Петроград|^Ленинград/;
const nameIn = (date: string) => (date < '1914-08-31' ? 'Петербург' : date < '1924-01-26' ? 'Петроград' : 'Ленинград');

describe('the capital on the Neva by its name of the day', () => {
  it('every scene there says the name the city had then', async () => {
    const wrong: string[] = [];
    for (const load of Object.values(ROOM_SCENES)) {
      const s = await load();
      if (!NEVA.test(s.place)) continue;
      const want = nameIn(s.date ?? String(s.year));
      if (!s.place.replace(/^Санкт-/, '').startsWith(want)) wrong.push(`${s.id}: «${s.place}», в ${s.date ?? s.year} — «${want}»`);
    }
    expect(wrong).toEqual([]);
  });
});
