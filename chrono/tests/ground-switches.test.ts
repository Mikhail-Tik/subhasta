import { describe, expect, it } from 'vitest';
import { BufferGeometry, Float32BufferAttribute, PerspectiveCamera } from 'three';
import { loadEra } from '../src/core/load';
import { GROUND_ROUTES, GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { readGrounds } from '../src/field3d/manifest';
import { pilotHash, views } from '../src/field3d/pilot/views';
import { notes, sources } from '../src/field3d/pilot/evidence';
import { VisibleFaces } from '../src/field3d/visibleFaces';

describe('the shared ground player', () => {
  const ix = loadEra(era1812);
  const routes = GROUND_ROUTES['war-1812'];
  it('lists every available field exactly once and keeps the 1789 route separate from the plan', () => {
    const ids = routes.flatMap(r => [r.id, ...(r.aliases ?? [])]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(routes.filter(r => r.engine === 'field').map(r => r.id).sort())
      .toEqual(readGrounds(GROUNDS['war-1812']).map(g => g.battleId).filter(id => ix.battles.has(id)).sort());
    expect(routes.filter(r => !r.secondary).map(r => r.id)).toEqual(['vienna-belvedere-1759','bastille-1789','borodino','smolensk','moscow','petersburg','paris-1812']);
    for (const v of views) expect(ids).toContain(pilotHash(v.place).slice('#ground-'.length));
  });
  it('lands on real features and recorded phases in the advertised year', () => {
    for (const r of routes.filter(r => r.engine === 'field')) {
      const b = ix.battles.get(r.id)!;
      expect(Number((r.arrival?.date ?? b.date.start).slice(0,4))).toBe(r.year);
      if (r.view) expect(b.features.find(f => f.id === r.view?.landmark)?.point).toBeDefined();
      if (r.arrival) expect(b.phases.some(p => (p.date ?? b.date.start) === r.arrival?.date &&
        p.time.replace(':','') === r.arrival.time)).toBe(true);
    }
  });
  it('keeps the eye level, citations and uncertainty split', () => {
    for (const v of views.filter(v => ['street','square'].includes(v.id))) expect(v.pose.y).toBe(1.7);
    expect(['V','S','U'].map(level => notes.filter(n => n.evidence === level).length)).toEqual([15,7,2]);
    expect(sources).toHaveLength(35);
  });
  it('keeps the terrain perimeter at distance and restores every face at street level', () => {
    const g = new BufferGeometry(), xyz: number[] = [], triangles: number[] = [];
    for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) {
      xyz.push(i, 0, j);
      const a = j * 13 + i;
      if (i < 12 && j < 12) triangles.push(a,a+13,a+1,a+1,a+13,a+14);
    }
    g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
    g.setIndex(triangles);
    const lod = new VisibleFaces(g, 64, { cols: 13, rows: 13 });
    const camera = new PerspectiveCamera(60,1,.1,10000);
    camera.position.set(6,3000,6);
    camera.lookAt(6,0,6);
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(g.drawRange.count).toBe(48*3);
    const kept = new Set(g.index!.array.slice(0,g.drawRange.count));
    for (let i = 0; i < 13; i++) for (const v of [i,156+i,13*i,13*i+12]) expect(kept.has(v)).toBe(true);
    camera.position.y = 50;
    camera.updateMatrixWorld();
    lod.update(camera);
    expect([...g.index!.array]).toEqual(triangles);
    expect(g.drawRange.count).toBe(triangles.length);
  });
});
