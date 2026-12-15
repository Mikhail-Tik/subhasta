/* The eye of the films (field3d/cut.ts, citycut.ts): never inside a house, a wall, a work or the ground, and nothing nearer than
   eight metres along its axis — at every tenth of every shot of the films of Moscow, Smolensk and Borodino; a street shot of a
   town stands between its houses. And the header says only what the record knows of a scene's time (field3d/when.ts). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { builtFrom, CityCut } from '../src/field3d/citycut';
import { City } from '../src/field3d/city';
import { Cut } from '../src/field3d/cut';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { knownOf, monthText } from '../src/field3d/when';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812);
type Pose = { eye: { x: number; y: number; z: number }; at: { x: number; y: number; z: number } };
const sound = (p: Pose, blocked: (x: number, y: number, z: number) => boolean): string => {
  const e = p.eye;
  if (blocked(e.x, e.y, e.z)) return 'inside';
  const dx = p.at.x - e.x, dy = p.at.y - e.y, dz = p.at.z - e.z, L = Math.hypot(dx, dy, dz) || 1;
  for (let s = 1; s <= 8; s++) if (blocked(e.x + (dx / L) * s, e.y + (dy / L) * s, e.z + (dz / L) * s)) return `blocked ${s} m ahead`;
  return '';
};
const everyMoment = (shots: readonly { kind: string; a: number; b: number; label: string; pose(m: number, u: number): Pose }[], blocked: (x: number, y: number, z: number) => boolean): string[] => {
  const bad: string[] = [];
  for (const s of shots) {
    if (s.kind === 'dark') continue;
    for (let u = 0; u <= 1.2001; u += 0.1) {
      const why = sound(s.pose(s.a + (s.b - s.a) * Math.min(1, u), u), blocked);
      if (why) { bad.push(`${s.label} (${s.kind}) at ${u.toFixed(1)}: ${why}`); break; }
    }
  }
  return bad;
};

for (const id of ['moscow', 'smolensk']) {
  describe(`the eye of the film of ${id}`, async () => {
    const b = ix.battles.get(id)!, m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!;
    const { heights, marks } = await groundOf(m);
    const g = new Ground(m, heights, marks);
    const plan = readPlan(relief(planOf(m.files.ground)), g)!;
    const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const geo = buildWorks(g, [], plan.villages.map((v) => ({ x: v.x, z: v.z, houses: v.houses ?? 14, church: v.church, stone: v.stone, town: v.town })), plan.masonry);
    const built = builtFrom(geo.getAttribute('position').array, geo.getIndex()?.array ?? null, g);
    const cut = new CityCut({ ground: g, battle: b, ix, masonry: plan.masonry, blazes: plan.blazes, built, solid: (x, z) => city.solidAt(x, z) });
    /* the test's own idea of what stands: the ground, the works' and landmarks' grid, the quarters' houses */
    const blocked = (x: number, y: number, z: number): boolean => {
      const gy = g.heightAt(x, z);
      if (y < gy + 1) return true;
      const i = Math.floor((x - built.x0) / built.cell), j = Math.floor((z - built.z0) / built.cell);
      if (i >= 0 && j >= 0 && i < built.cols && j < built.rows && built.h[j * built.cols + i]! > y - gy) return true;
      return y < gy + 13 && city.solidAt(x, z);
    };
    it('never puts the eye in a house, a wall or the ground, nor hard against one', () => {
      expect(everyMoment(cut.shots, blocked)).toEqual([]);
    });
    it('stands a street shot between houses: the houses of the quarters on both hands', () => {
      for (const s of cut.shots.filter((q) => q.kind === 'street' && q.label.startsWith('На улице'))) {
        const p = s.pose(s.a, 0), dx = p.at.x - p.eye.x, dz = p.at.z - p.eye.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
        let sides = 0;
        /* every half metre: a plank fence on the red line between two houses is a few decimetres thick */
        for (const sg of [-1, 1]) for (let d = 5; d <= 30; d += 0.5) if (city.solidAt(p.eye.x - uz * d * sg, p.eye.z + ux * d * sg)) { sides++; break; }
        expect(sides, s.label).toBe(2);
      }
    });
  });
}

describe('the eye of the film of Borodino', async () => {
  const b = ix.battles.get('borodino')!, [m] = readGrounds(GROUNDS['war-1812']);
  const { heights, marks } = await groundOf(m!);
  const g = new Ground(m!, heights, marks);
  const cut = new Cut({ ground: g, battle: b, ix });
  it('never puts the eye in the ground, a work or a village house, nor hard against one', () => {
    const blocked = (x: number, y: number, z: number): boolean => (cut as unknown as { blocked(x: number, y: number, z: number): boolean }).blocked(x, y, z);
    expect(everyMoment(cut.shots, blocked)).toEqual([]);
  });
});

describe('the time a film header gives', () => {
  const phases = [...ix.battles.values()].flatMap((b) => b.phases.map((p) => ({ b: b.id, p })));
  it('gives no day where the source names none, and no clock where it names no hour', () => {
    const kutuzov = phases.find((q) => q.p.title.includes('Казанской'))!.p;
    expect(knownOf(kutuzov)).toBe('month');
    expect(monthText(kutuzov, '')).toBe('август 1812 г.');
    const tariff = phases.find((q) => q.p.title.startsWith('Тариф'))!.p;
    expect(monthText(tariff, '')).toBe('конец 1810 г.');
    expect(knownOf(phases.find((q) => q.p.title.startsWith('Союз со Швецией'))!.p)).toBe('day');
    expect(knownOf({ timeLabel: 'в полдень 6 (18) сентября' })).toBe('hour');
    expect(knownOf({ timeLabel: 'около 6 часов утра' })).toBe('hour');
  });
  it('reads every phase of every film: a label that says the day is not named never gets a day', () => {
    for (const { b, p } of phases) {
      const t = (p.timeLabel ?? '').toLowerCase();
      if (/не (назван|называ)/.test(t) && /(дн[яеь]|день)/.test(t)) expect(knownOf(p), `${b}: ${p.title}`).toBe('month');
      if (knownOf(p) === 'month') expect(monthText(p, 'август 1812 г.'), `${b}: ${p.title}`).not.toMatch(/\d{1,2}\s+[а-я]+\s+\(/);
    }
  });
});
