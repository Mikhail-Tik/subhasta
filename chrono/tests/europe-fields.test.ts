import { describe, expect, it } from 'vitest';
import { battleClock, unitsAt } from '../src/core/battle';
import { oldStyle, toIso } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { judgeHost } from '../src/core/whitelist';
import { CARTRIDGES, GROUND_ROUTES, GROUNDS } from '../src/data/eras';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import type { TacticalBattle } from '../src/types/chronoglobe';
import { groundOf, planOf, relief } from './relief';

const key = 'war-1812';
const ix = loadEra(CARTRIDGES[key]);
const surveys = readGrounds(GROUNDS[key]);
const survey = (id: string) => surveys.find(m => m.battleId === id)!;
const route = (id: string) => GROUND_ROUTES[key]!.find(r => r.id === id)!;
const field = (id: string) => ix.battles.get(id)!;
const moravia = field('austerlitz'), senate = field('senate-1825'), paris = field('paris-1812');

async function measured(id: string): Promise<Ground> {
  const m = survey(id);
  const { heights, marks } = await groundOf(m);
  return new Ground(m, heights, marks);
}

function citations(b: TacticalBattle) {
  return [
    ...b.provenance,
    ...[...b.features, ...b.phases, ...b.hq, ...b.strengths, ...b.losses].map(f => f.provenance),
    ...b.units.flatMap(u => u.positions.map(q => q.provenance)),
    ...(b.atmosphere ?? []).flatMap(a => a.provenance),
  ];
}

describe('one landscape, different historical days', () => {
  it.each([['senate-1825', 'petersburg'], ['paris-1812', 'paris']])(
    '%s shares the measured surface of %s without copying its clock or population', (id, original) => {
      const a = survey(id), b = survey(original);
      expect(a.files.ground).toBe(b.files.ground);
      expect(a.files.streams).toBe(b.files.streams);
      expect(a.grid).toEqual(b.grid);
      expect(a.origin).toEqual(b.origin);
      expect(a.sha256).toEqual(b.sha256);
      expect(a.files.life).toBeUndefined();
      expect(field(id).date.start).not.toBe(field(original).date.start);
      expect(field(id).units).toEqual([]);
      expect(field(id).hq).toEqual([]);
    },
  );

  it('keeps the 1812 Paris visit on Borodino day, with neither the demolished castle nor the 1814 battle', async () => {
    const g = await measured(paris.id);
    const raw = relief(planOf(survey(paris.id).files.ground));
    const before = readPlan(raw, g, '1789-07-14')!.masonry!;
    const onDay = readPlan(raw, g, paris.date.start)!.masonry!;
    expect(before.castles?.some(c => c.name === 'Бастилия')).toBe(true);
    expect(onDay.castles).toHaveLength(0);
    expect(onDay.buildings.some(b => b.name.includes('Дом коменданта'))).toBe(false);
    expect(onDay.buildings.some(b => b.name === 'Лувр')).toBe(true);
    expect(paris.date.start).toBe('1812-09-07');
    expect(paris.features.map(f => f.id).sort()).toEqual(['louvre', 'notre-dame', 'tuileries']);
    expect(paris.phases.every(p => p.evidence === 'reconstruction')).toBe(true);
    expect(field('paris').date.start).toBe('1814-03-30');
  });

  it('keeps the Senate oath and the eyewitness episode independent of the earlier street plan', async () => {
    expect(senate.date.start).toBe('1825-12-26');
    expect(toIso(oldStyle(senate.date.start))).toBe('1825-12-14');
    const g = await measured(senate.id);
    const town = readPlan(relief(planOf(survey(senate.id).files.ground)), g, senate.date.start)!;
    expect(town.masonry!.buildings.some(b => b.name.includes('Адмиралтейство'))).toBe(true);
    expect(town.masonry!.buildings.some(b => b.name === 'Петропавловский собор')).toBe(true);
    const feature = (id: string) => senate.features.find(f => f.id === id)!;
    for (const id of ['admiralty', 'peter-paul-cathedral', 'senate']) {
      expect(feature(id).point).toEqual(field('petersburg').features.find(f => f.id === id)!.point);
    }
    for (const id of ['insurgent-square', 'government-troops']) {
      expect(feature(id).evidence).toBe('reconstruction');
      expect(field('petersburg').features.some(f => f.id === id)).toBe(false);
    }
    expect(ix.source(feature('senate').provenance.sourceId)?.sourceType).toBe('archival_doc');
    expect(route(senate.id).arrival).toEqual({ date: senate.date.start, time: '1300' });
    const drum = senate.phases.find(p => p.time === '13:00')!;
    expect(drum.timeLabel).toContain('час неизвестен');
    expect(drum.provenance.sourceId).toBe(feature('insurgent-square').provenance.sourceId);
    expect(drum.provenance.sourceId).not.toBe(feature('admiralty').provenance.sourceId);
    expect(senate.phases.every(p => (p.date ?? senate.date.start) === senate.date.start)).toBe(true);
  });

  it('lands on the Moravian survey near the two formations at nine, without borrowing 1812 troop records', async () => {
    expect(moravia.date.start).toBe('1805-12-02');
    expect(toIso(oldStyle(moravia.date.start))).toBe('1805-11-20');
    expect(route(moravia.id).arrival).toEqual({ date: moravia.date.start, time: '0900' });
    const g = await measured(moravia.id);
    expect(survey(moravia.id).files.ground).toMatch(/austerlitz-ground/);
    for (const point of [...moravia.features.map(f => f.point!), ...moravia.hq.map(h => h.coord),
      ...moravia.units.flatMap(u => u.positions.map(p => p.coord))]) {
      const { x, z } = g.toLocal(point.lat, point.lng);
      expect(g.contains(x, z)).toBe(true);
    }
    const eye = route(moravia.id).eye!;
    const at = battleClock(moravia);
    const near = unitsAt(moravia, at('09:00')).filter(u => {
      const { x, z } = g.toLocal(u.lat, u.lng);
      return Math.hypot(x - eye.x, z - eye.z) < 700;
    });
    expect(new Set(near.map(u => u.u.side))).toEqual(new Set(['russia', 'coalition']));
    expect(moravia.units.every(u => !u.unitId && u.positions.every(p => p.evidence === 'reconstruction'))).toBe(true);
    expect(moravia.phases.find(p => p.time === '09:00')?.title).toContain('Працена');
    expect(moravia.hq.filter(h => h.time === '09:00').map(h => h.personId).sort()).toEqual(['alexander-i', 'kutuzov']);
    expect(moravia.hq.find(h => h.personId === 'napoleon')?.coord).toEqual(moravia.features.find(f => f.id === 'zuran')!.point);
    expect(moravia.atmosphere?.every(a => a.date === moravia.date.start && at(a.from) < at(a.to))).toBe(true);
    expect(moravia.atmosphere?.some(a => a.where === 'valleys' && at(a.from) <= at('09:00') && at(a.to) >= at('09:00'))).toBe(true);
  });

  it('resolves every place, phase, position and weather citation in the loaded cartridge', () => {
    for (const b of [moravia, senate, paris]) {
      for (const p of citations(b)) {
        const record = ix.source(p.sourceId);
        expect(record?.id).toBe(p.sourceId);
        expect(p.citationDetail.trim().length).toBeGreaterThan(0);
        expect(judgeHost(record!.url!)).toBe('trusted');
      }
    }
    expect(moravia.provenance.map(p => ix.source(p.sourceId)?.sourceType))
      .toEqual(expect.arrayContaining(['map_dataset', 'memoir', 'academic_monograph']));
    expect(moravia.phases.some(p => p.provenance.sourceId === 'md-1844-1805')).toBe(true);
    expect(moravia.phases.some(p => p.provenance.sourceId === 'stutterheim-1807')).toBe(true);
    expect(senate.phases.every(p => p.provenance.sourceId.startsWith('senate-1825-'))).toBe(true);
  });
});
