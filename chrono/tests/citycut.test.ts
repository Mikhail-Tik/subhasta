/* A town's film (field3d/citycut.ts): Moscow's scenes cover the phases of the town's record in their order, with the rain of
   the record as a scene of its own; the camera is a function of the minute, keeps off the ground and the roofs, and never jumps;
   a street shot stands on open ground; the panorama is the high bank the ground's manifest names. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { builtFrom, CityCut, fireGlow } from '../src/field3d/citycut';
import { Ground, groundBytes, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';

const ix = loadEra(era1812);
const b = ix.battles.get('moscow')!;
const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const file = (f: string): unknown => JSON.parse(new TextDecoder().decode(readFileSync(join(__dirname, '..', '..', 'docs', 'img', 'relief', f)))) as unknown;
const { heights, marks } = groundBytes(file(m.files.ground));
const g = new Ground(m, heights, marks);
const plan = readPlan(file(m.files.ground.replace(/-ground\.json$/, '-plan1812.json')), g)!;
const geo = buildWorks(g, [], plan.villages.map((v) => ({ x: v.x, z: v.z, houses: v.houses ?? 14, church: v.church, stone: v.stone, town: v.town })), plan.masonry);
const built = builtFrom(geo.getAttribute('position').array, geo.getIndex()?.array ?? null, g);
const cut = new CityCut({ ground: g, battle: b, ix, masonry: plan.masonry, blazes: plan.blazes, built });


describe('the film of Moscow', () => {
  it('gives every phase of the town\'s record a scene, in order, and the record\'s rain a scene of its own', () => {
    const seen = cut.scenes.filter((s) => s.phase >= 0).map((s) => s.phase);
    expect(new Set(seen).size).toBe(b.phases.length);
    for (let i = 1; i < cut.scenes.length; i++) expect(cut.scenes[i]!.a).toBeGreaterThanOrEqual(cut.scenes[i - 1]!.a);
    const rain = cut.scenes.find((s) => s.air?.kind === 'rain');
    expect(rain).toBeTruthy();
    expect(rain!.shots.some((s) => s.kind === 'street' || s.kind === 'wide')).toBe(true);
    const kinds = new Set(cut.shots.map((s) => s.kind));
    for (const k of ['wide', 'street', 'wall', 'panorama'] as const) expect(kinds.has(k)).toBe(true);
    expect(cut.seconds).toBeGreaterThan(60);
  });
  it('stands the panorama on the high bank the manifest names, south-west of the Kremlin over the river', () => {
    const p = cut.shots.find((s) => s.kind === 'panorama')!;
    expect(p.label).toBe('С Воробьёвых гор');
    const e = p.pose(p.a, 0).eye, c = cut.scenes[0]!.place;
    const bearing = (Math.atan2(e.x - c.x, -(e.z - c.z)) * 180) / Math.PI;
    expect(bearing < -90 && bearing > -180).toBe(true);           // south-west of the town's middle
    expect(e.y - g.heightAt(e.x, e.z)).toBeGreaterThan(15);
  });
  it('puts a street shot on open ground at a man\'s eye, and a wall shot on the walk of a wall', () => {
    for (const s of cut.shots.filter((x) => x.kind === 'street')) {
      const e = s.pose(s.a, 0).eye;
      expect(cut.builtAt(e.x, e.z)).toBeLessThan(0.6);
      expect(e.y - g.heightAt(e.x, e.z)).toBeCloseTo(1.7, 1);
    }
    for (const s of cut.shots.filter((x) => x.kind === 'wall')) {
      const e = s.pose(s.a, 0).eye;
      expect(e.y - g.heightAt(e.x, e.z)).toBeGreaterThan(6);
      expect(s.label.startsWith('Со стены')).toBe(true);
    }
  });
  it('makes the camera a function of the minute, off the ground and the roofs, without a jump', () => {
    const ms: number[] = [];
    for (let t = 0; t <= cut.seconds; t += 0.25) ms.push(cut.minuteAt(t));
    const fwd = ms.map((x) => cut.pose(x)), back = [...ms].reverse().map((x) => cut.pose(x)).reverse();
    fwd.forEach((p, i) => { expect(p.eye.x).toBeCloseTo(back[i]!.eye.x, 6); expect(p.eye.y).toBeCloseTo(back[i]!.eye.y, 6); });
    for (let i = 0; i < fwd.length; i++) {
      const p = fwd[i]!;
      expect(p.eye.y).toBeGreaterThan(g.heightAt(p.eye.x, p.eye.z) + 1);
      if (i === 0 || cut.dark(ms[i]!) > 0.5 || cut.dark(ms[i - 1]!) > 0.5) continue;
      const q = fwd[i - 1]!;
      /* a quarter of a second of the screen: no flight crosses more than 800 m in it (the swoop from the far bank into a
         street, six kilometres in eight seconds at the most, is the fastest) */
      expect(Math.hypot(p.eye.x - q.eye.x, p.eye.y - q.eye.y, p.eye.z - q.eye.z)).toBeLessThan(800);
    }
  });
  it('reads the town\'s fire as one glow: none before the first seat, strong on the night of 16 September', () => {
    expect(fireGlow(plan.blazes, 600).k).toBe(0);
    expect(fireGlow(plan.blazes, 2 * 1440 + 23 * 60).k).toBeGreaterThan(0.5);
  });
});
