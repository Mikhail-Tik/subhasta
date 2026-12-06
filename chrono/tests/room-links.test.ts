import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { Clock } from '../src/core/clock';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { hashOf, routeOfHash, sharedDayTime } from '../src/ui/room';

const ix = loadEra(era1812);

describe('reading-room teaching links', () => {
  it('restores the selected civil day, region and lens from an address', () => {
    const chosen = { kind: 'day', date: '1812-09-07', region: 'army', lens: 'everyday' } as const;
    const route = routeOfHash('#' + hashOf(chosen));
    expect(route).toEqual(chosen);
    const time = sharedDayTime(ix, route)!;
    const clock = new Clock(ix);
    clock.flyTo(1);
    clock.update(0.1);
    clock.restore(time);
    expect(Math.floor(clock.frame.day)).toBe(isoToJdn(chosen.date));
    expect(clock.frame.when).toBe('26 августа (7 сентября) 1812');
    expect(clock.busy).toBe(false);
    expect(clock.update(0.1).t).toBe(time);
  });

  it('preserves legacy links and tolerates malformed and out-of-era dates', () => {
    expect(routeOfHash('#v')).toEqual({ kind: 'day' });
    expect(routeOfHash('#p-kutuzov')).toEqual({ kind: 'person', id: 'kutuzov' });
    expect(routeOfHash('#borodino')).toBeNull();
    expect(routeOfHash('#v?date=1812-02-31&lens=unsupported')).toEqual({ kind: 'day' });
    expect(sharedDayTime(ix, routeOfHash('#v?date=1912-01-01'))).toBeUndefined();
  });
});
