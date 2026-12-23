/* A door between the films of the page (board A-10): each film named by its cartridge's own title and years. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARTRIDGES, DEFAULT_CARTRIDGE } from '../src/data/eras';
import { EPOCH_DOORS, epochHref, otherEpochs } from '../src/ui/epochs';

const dir: Record<string, string> = { 'war-1812': '1812', 'revolution-1917': 'revolution-1917' };

describe('the doors between the films', () => {
  it('name every cartridge of the page by its own title and years', () => {
    for (const id of Object.keys(CARTRIDGES)) {
      const door = EPOCH_DOORS.find((e) => e.id === id);
      expect(door, id).toBeTruthy();
      const era = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', 'eras', dir[id] ?? id, 'era.json'), 'utf8')) as {
        title: string; globalTimelineRange: { startDate: string; endDate: string } };
      expect(door!.title).toBe(era.title);
      expect(door!.years).toBe(`${era.globalTimelineRange.startDate.slice(0, 4)}–${era.globalTimelineRange.endDate.slice(0, 4)}`);
    }
  });
  it('leave out the film on the screen and the films the page does not hold', () => {
    expect(otherEpochs('war-1812', ['war-1812', 'revolution-1917']).map((e) => e.id)).toEqual(['revolution-1917']);
    expect(otherEpochs('revolution-1917', ['war-1812', 'revolution-1917']).map((e) => e.id)).toEqual(['war-1812']);
    expect(otherEpochs('war-1812', ['war-1812'])).toEqual([]);
  });
  it('write the address of a film', () => {
    expect(epochHref('revolution-1917', DEFAULT_CARTRIDGE, '')).toBe('?era=revolution-1917');
    expect(epochHref(DEFAULT_CARTRIDGE, DEFAULT_CARTRIDGE, '?era=revolution-1917')).toBe('?');
    expect(epochHref('revolution-1917', DEFAULT_CARTRIDGE, '?intro=1')).toBe('?intro=1&era=revolution-1917');
  });
});
