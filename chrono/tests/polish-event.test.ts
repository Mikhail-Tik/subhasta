import { expect, it } from 'vitest';
import { tarutino1812 } from '../src/data/eras/timemachine/tarutino-1812';
import { roomTimes } from '../src/field3d/room/ui';

it('Tarutino — changing the hour of inspection preserves the evening of the event', () => {
  const scene = tarutino1812;
  const first = roomTimes(scene, scene.hour), day = roomTimes(scene, 13);
  expect(first.date).toBe('Событие · 23 сентября (5 октября) 1812 года, вечер');
  expect(first.clock).toMatch(/^Осмотр\s18:20$/);
  expect(day.date).toBe(first.date);
  expect(day.clock).toMatch(/^Осмотр\s13:00$/);
  expect(day.label).toBe('Время осмотра');
  expect(roomTimes(scene, 0.25).clock).toMatch(/^Осмотр\s00:15$/);
  expect(scene.hour).toBe(18.33);
});

it('a date without a time of day keeps the ordinary label', () => {
  expect(roomTimes({ id: 'other', dateLine: '1812 год' }, 13)).toEqual({
    date: '1812 год', clock: '13:00', label: 'Час дня',
  });
});
