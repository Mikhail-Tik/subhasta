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

describe('one row of epochs for the city under all its names', async () => {
  const { GROUND_ROUTES } = await import('../src/data/eras');
  const { epochsOf } = await import('../src/data/eras/timemachine');
  it('the revolution film: from Smolny 1917 the row runs back to 1905 and 1906, and Smolny holds its own year', () => {
    const row = epochsOf(GROUND_ROUTES['revolution-1917']!, 'petrograd-1917');
    expect(row.map((r) => r.year)).toEqual(expect.arrayContaining([1866, 1905, 1906, 1917]));
    expect(row.find((r) => r.year === 1917)!.id).toBe('petrograd-1917');
    expect(epochsOf(GROUND_ROUTES['revolution-1917']!, 'winter-palace-1917').find((r) => r.year === 1917)!.id).toBe('winter-palace-1917');
  });
});
