import { expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';

it('dates the Washington act and the presidential proclamation separately before the Neman crossing', () => {
  const { pkg } = loadEra(era1812);
  const crossingDate = pkg.chapters.find((chapter) => chapter.id === 'neman')!.narrativeBeats[0]!.date!.start;
  expect(crossingDate).toBe('1812-06-24');

  for (const [id, daysBefore, sourceId] of [
    ['us-congress-war-act-1812', 6, 'us-statutes-2-755'],
    ['madison-proclamation-war-1812', 5, 'madison-broadside-1812'],
  ] as const) {
    const document = pkg.synchrony!.find((node) => node.id === id)!;
    expect(document.date.precision).toBe('day');
    expect(isoToJdn(crossingDate) - isoToJdn(document.date.start)).toBe(daysBefore);
    expect(document.provenance).toMatchObject({ certainty: 'V', sourceId });
  }
});
