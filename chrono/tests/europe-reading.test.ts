import { describe, expect, it } from 'vitest';
import { judgeHost, namesBannedSource } from '../src/core/whitelist';
import { groundAddress, readGroundAddress } from '../src/core/groundAddress';
import { loadEra } from '../src/core/load';
import { comparisonDate, comparisonMinute, onComparisonDay } from '../src/core/comparison';
import { CARTRIDGES, GROUND_ROUTES } from '../src/data/eras';
import { readings, portraits } from '../src/data/eras/europe/reading';
import { sameDay } from '../src/data/eras/europe/sameday';

const ix = loadEra(CARTRIDGES['war-1812']);
/* the time machine's 1:1 scenes read from their own «Источник +» (tests/sandbox.test.ts), not from this room */
const routes = GROUND_ROUTES['war-1812']!.filter(r => r.engine !== 'room');
describe('The reading room on the ground', () => {
  it('round-trips multi-year and hyphenated ground addresses without confusing times with years', () => {
    for (const [id, time] of [['petersburg',579*1440+661],['moscow',2*1440+727],['paris',18*60+12],['senate-1825',780],['borodino',-2100]] as const) {
      const hash = groundAddress(ix.fields.get(id)!,time,'visitor');
      expect(hash).not.toBe('#ground-paris-1812');
      expect(readGroundAddress(hash,ix.fields)).toEqual({id,minutes:time,eyes:'visitor'});
    }
  });
  it('offers a reading for every ground and every stop between the wars and 1861', () => {
    const ids = [...routes.map(r => r.id === 'bastille' ? 'bastille-1789' : r.id), 'tilsit','vienna','sevastopol','emancipation'];
    expect(new Set(Object.keys(readings))).toEqual(new Set(ids));
    for (const r of Object.values(readings)) {
      expect(r.sections.length).toBeGreaterThan(0);
      for (const p of r.people) expect(portraits[p]).toBeDefined();
      for (const s of r.sections) {
        if (s.grade === 'U') expect(s.basis).toBe('reconstruction');
        else expect(s.source.length).toBeGreaterThan(10);
        if (s.url) expect(judgeHost(s.url),s.url).toBe('trusted');
        expect(namesBannedSource(s.source)).toBe(false);
      }
    }
    expect(Object.keys(portraits)).toHaveLength(6);
    for (const p of Object.values(portraits)) {
      expect(p.image).toBeTruthy();
      expect(judgeHost(p.url),p.url).toBe('trusted');
      expect(p.title).toMatch(/общественное достояние/i);
    }
  });
  it('labels neighbouring documents separately from evidence for 7 September', () => {
    expect(Object.keys(sameDay)).toHaveLength(7);
    for (const [id, s] of Object.entries(sameDay)) {
      expect(readings[id]).toBeDefined();
      expect(judgeHost(s.url!),s.url).toBe('trusted');
    }
    for (const id of ['paris-1812','tilsit','smolensk']) expect(sameDay[id]!.grade).toBe('U');
  });
  it('shows the same instant and keeps each city’s own record unmodified', () => {
    const cmp = routes.filter(r => r.year === 1812);
    expect(cmp.length).toBe(5);
    for (const r of cmp) {
      const b = ix.battles.get(r.id)!, before = JSON.stringify(b);
      const day = onComparisonDay(b);
      expect(day.date.start).toBe(comparisonDate);
      expect(day.phases.length).toBeGreaterThan(0);
      expect(comparisonMinute(day)-Math.round(day.centre.lng*4)).toBe(600);
      if (r.id !== 'borodino') {
        expect(day.units).toEqual([]);
        expect(day.hq).toEqual([]);
        expect(day.atmosphere).toBeUndefined();
      }
      for (const phase of day.phases) expect(ix.source(phase.provenance.sourceId)).toBeDefined();
      expect(JSON.stringify(b)).toBe(before);
    }
  });
});
