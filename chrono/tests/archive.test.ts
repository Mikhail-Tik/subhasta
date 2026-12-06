import { expect, it } from 'vitest';
import { ARCHIVE_GUIDES } from '../src/data/archive-guides';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { judgeHost } from '../src/core/whitelist';

it('opens every guided archive reading at its own approved source', () => {
  const ix = loadEra(era1812);
  const readings = ARCHIVE_GUIDES[ix.pkg.eraId]!.flatMap(group => group.readings);
  expect(readings.length).toBeGreaterThan(0);
  expect(new Set(readings.map(r => r.sourceId)).size).toEqual(readings.length);
  for (const { sourceId } of readings) {
    const url = ix.source(sourceId)?.url;
    expect(url, sourceId).toBeTruthy();
    expect(judgeHost(url!)).toBe('trusted');
  }
});
