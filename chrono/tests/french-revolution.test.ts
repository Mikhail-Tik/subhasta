import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Group, InstancedMesh, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { judgeHost } from '../src/core/whitelist';
import { buildFortress } from '../src/field3d/pilot/fortress';
import { buildCathedral } from '../src/field3d/pilot/cathedral';
import { buildQuarter } from '../src/field3d/pilot/distance';
import { constrain, details, pilotHash, views } from '../src/field3d/pilot/views';
import { notes, people, sources } from '../src/field3d/pilot/evidence';
import { buildCitizens } from '../src/field3d/shared/citizens';
import { buildProcession } from '../src/field3d/shared/procession';
import { buildSurfaces } from '../src/field3d/shared/surfaces';
import { RELIEF } from './relief';

const file = readFileSync(RELIEF + '/field/paris-plan1812.json', 'utf8');
const sourceIds = new Set(sources.map(s => s.id));

describe('Paris · the two 1789 grounds', () => {
  it('keeps the plan of PR 31 intact and uses metres at the bridge', () => {
    const raw = JSON.parse(file), before = JSON.stringify(raw);
    const c = raw.masonry.castles.find((x: {id: string}) => x.id === 'bastille');
    expect(c.towers).toHaveLength(8);
    expect(c.height).toBe(24);
    const site = buildFortress(new Group(), raw);
    expect(site.gateZ).toBeCloseTo(-13.2, 0);
    expect(site.floor).toBeLessThan(-8);
    expect(site.moat).toHaveLength(c.moat.length);
    expect(JSON.stringify(raw)).toBe(before);
    expect(() => buildFortress(new Group(), null)).toThrow(/bridge/);
    c.towers.pop();
    expect(() => buildFortress(new Group(), raw)).toThrow(/invalid/);
    expect(pilotHash('bastille')).toBe('#ground-bastille-1789');
    expect(pilotHash('cathedral')).toBe('#ground-notre-dame-1789');
    expect(constrain(0,-80,views[0])[1]).toBeGreaterThan(site.gateZ);
    expect(constrain(5,-8,views[0])[1]).toBeGreaterThanOrEqual(10);
  });
  it('has inspectable references, four linked people and separate uncertainty for scenes', () => {
    expect(sourceIds.size).toBe(sources.length);
    for (const s of sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(judgeHost(s.url!), s.id).toBe('trusted');
    }
    const ids = new Set(notes.map(n => n.id));
    expect(ids.size).toBe(notes.length);
    const all = [...views, ...details];
    expect(new Set(all.flatMap(v => v.pins))).toEqual(ids);
    for (const n of notes) {
      expect(['V','S','U']).toContain(n.evidence);
      expect(n.sourceIds.length).toBeGreaterThan(0);
      n.sourceIds.forEach(id => expect(sourceIds.has(id), id).toBe(true));
    }
    expect(people.map(p => p.id).sort()).toEqual(['desmoulins','hulin','launay','thuriot']);
    for (const p of people) {
      expect(notes.find(n => n.id === p.id)?.text).toContain('U ·');
      expect(details.some(v => v.id === p.id)).toBe(true);
      p.provenance.forEach(ref => expect(sourceIds.has(ref.sourceId), p.id).toBe(true));
    }
    expect(notes.find(n => n.id === 'water')?.evidence).toBe('U');
    expect(notes.find(n => n.id === 'bread')?.evidence).toBe('S');
  });
  for (const place of ['bastille', 'cathedral'] as const) it(place + ' batches the set and seeks without drift', () => {
    const root = new Group();
    const castle = place === 'bastille' ? buildFortress(root, JSON.parse(file)) : undefined;
    if (!castle) buildCathedral(root)(15.5);
    buildQuarter(root, place);
    const surfaces = buildSurfaces(root, castle);
    const crowd = buildCitizens(root, place), vehicles = buildProcession(root, place);
    const camera = new PerspectiveCamera(52, 1.6, .1, 440);
    const frame = (t: number, hour: number) => {
      crowd.update(t, hour);
      vehicles.update(t, hour);
      surfaces.update(t, hour);
      const batches = root.children.filter(o => o instanceof InstancedMesh);
      for (const mesh of batches) {
        expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count);
        expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true);
      }
      return batches.map(m => [m.count, ...m.instanceMatrix.array.slice(0, m.count * 16)]);
    };
    const first = frame(13.5, 15.5);
    expect(frame(90, 7)).not.toEqual(first);
    surfaces.setWet(false);
    surfaces.setWet(true);
    expect(frame(13.5, 15.5)).toEqual(first);
    if (castle) for (const p of people) expect(crowd.positions[p.id]).toBeInstanceOf(Vector3);
    for (const v of [...views, ...details].filter(v => v.place === place)) {
      const { x, y, z, lx, ly, lz } = v.pose;
      camera.position.set(x, y, z);
      camera.lookAt(lx, ly, lz);
      crowd.update(13.5, 15.5, camera);
      expect(vehicles.positions.horse.toArray().every(Number.isFinite)).toBe(true);
    }
    const meshes = root.children.filter(o => o instanceof Mesh);
    expect(meshes.length + meshes.filter(m => m.castShadow).length).toBeLessThan(120);
  });
});
