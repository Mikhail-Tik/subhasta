import { expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { moscowMoment } from '../src/ui/street';

const ix = loadEra(era1812);

it('Red Square follows the selected day and hour, retaining its own evening description', () => {
  const field = ix.battles.get('moscow')!;
  const moment = (minute: number) => moscowMoment(field, { date: '1812-09-16', time: '1800' }, minute);
  expect(moment(3300)?.when).toContain('07:00');
  expect(moment(3300)?.phase.title).toBe('Ветер');
  expect(moment(3600)?.phase.title).toBe('Огонь у Кремля');
  expect(moment(3960)).toBeNull();
  expect(moment(4019.99)).toBeNull();
  expect(moment(2520)?.when).toContain('15');
  expect(moment(4440)?.phase.title).toBe('Квартал штаба в огне');
});
