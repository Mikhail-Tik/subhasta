import { describe, expect, it } from 'vitest';
import { EARTH_KM as R } from '../src/core/math';
import { at, destinations, dropTime, fall, GM, launch, moonDrop, speeds, TOP } from '../src/newton/physics';

describe('PHY-1 · вдоль горизонта, 100 км, без воздуха и вращения', () => {
  const table = [
    [3, 467, 'Север Франции'], [5, 934, 'Под Бордо'], [7, 2238, 'Марокко'],
    [7.5, 3713, 'Сахара'], [7.8, 11700, 'Южная Атлантика'],
  ] as const;
  it.each(table)('%s км/с → %s км · %s', (v, km, place) => {
    const f = launch(v);
    expect(destinations[speeds.indexOf(v)]).toBe(place);
    expect(f.result).toBe('land');
    const precision = v === 7.8 ? 100 : 1;
    expect(Math.round(f.range! / precision) * precision).toBe(km);
    // Independent conic solution: r = p / (1 + (p/r₀ − 1) cos θ).
    const p = (TOP * v) ** 2 / GM;
    expect(f.range).toBeCloseTo(R * Math.acos((p / R - 1) / (p / TOP - 1)), 5);
    const end = at(f, 1);
    expect(Math.hypot(end.x, end.y)).toBeCloseTo(R, 6);
    expect(f.path.slice(0, -1).every(q => Math.hypot(q.x, q.y) > R)).toBe(true);
  });
  it('7,85 · с севера через 86 минут', () => {
    const f = launch(7.85), end = at(f, 1);
    expect(f.result).toBe('orbit');
    expect(f.range).toBeNull();
    expect(Math.round(f.duration / 60)).toBe(86);
    expect(Math.min(...f.path.map(q => Math.hypot(q.x, q.y)))).toBeGreaterThan(R + 99.99);
    expect(at(f, .99).y).toBeLessThan(0);
    expect(end.x).toBeCloseTo(TOP, 5);
    expect(end.y).toBeCloseTo(0, 5);
  });
  it('11,2 · положительная энергия на всём пути', () => {
    const f = launch(11.2);
    expect(f.result).toBe('escape');
    expect(f.path.every(q => (q.vx ** 2 + q.vy ** 2) / 2 > GM / Math.hypot(q.x, q.y))).toBe(true);
  });
  it('яблоко за секунду и прогиб орбиты Луны за минуту', () => {
    expect(fall(1)).toBeCloseTo(4.9, 1);
    expect(moonDrop(60)).toBeCloseTo(4.9, 1);
    expect(moonDrop(1) * 1000).toBeCloseTo(1.36, 2);
    expect(fall(dropTime)).toBeCloseTo(3.96, 6);
    expect(dropTime).toBeLessThan(1);
  });
});
