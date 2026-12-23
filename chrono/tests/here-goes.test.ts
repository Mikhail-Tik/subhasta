/* The scene's gold place name leads on (board A-9): into the 1:1 place of the same spot and years, else to the day's documents. */
import { describe, expect, it } from 'vitest';
import { GROUND_ROUTES } from '../src/data/eras';
import { hereDoor, hereTitle, kmBetween } from '../src/ui/here';

const routes = GROUND_ROUTES['war-1812']!;

describe('the gold place name', () => {
  it('measures the way', () => {
    expect(kmBetween({ lat: 55.752, lng: 37.6175 }, { lat: 59.9386, lng: 30.3141 })).toBeGreaterThan(620);
    expect(kmBetween({ lat: 55.752, lng: 37.6175 }, { lat: 59.9386, lng: 30.3141 })).toBeLessThan(640);
  });
  it('leads Тарутино and Малоярославец into their scenes at 1:1', () => {
    expect(hereDoor(routes, { lat: 55.1636, lng: 36.9686 }, 1812)?.id).toBe('tarutino-1812');
    expect(hereDoor(routes, { lat: 55.0167, lng: 36.4667 }, 1812)?.id).toBe('maloyaroslavets-1812');
  });
  it('does not lead to a scene of other years or far away', () => {
    expect(hereDoor(routes, { lat: 55.1636, lng: 36.9686 }, 1825)).toBeNull();
    expect(hereDoor(routes, { lat: 50.9787, lng: 11.0328 }, 1808)).toBeNull();   // Эрфурт
    expect(hereDoor(routes, null, 1812)).toBeNull();
  });
  it('says where it leads', () => {
    expect(hereTitle(null)).toBe('Документы этого дня');
    expect(hereTitle({ id: 'x', title: 'Тарутинский лагерь', year: 1812, engine: 'room' })).toContain('Тарутинский лагерь');
  });
});
