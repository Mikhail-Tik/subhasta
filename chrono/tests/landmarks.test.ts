/* The landmarks (field3d/landmarks.ts): every Moscow hero of the plan's file is drawn here and left out by works.ts; the
   geometry is finite and stands on the ground; each carries its card's words; Petersburg's two models build from a plan's names. */
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Ground, readGrounds } from '../src/field3d/ground';
import { groundOf, planOf, relief } from './relief';
import { buildLandmarks, isLandmark, landmarkNote, PETERSBURG } from '../src/field3d/landmarks';
import { readPlan } from '../src/field3d/plan1812';

const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const file = relief;
const { heights, marks } = await groundOf(m);
const g = new Ground(m, heights, marks);
const plan = readPlan(file(planOf(m.files.ground)), g)!;

describe('the landmarks', () => {
  it('draws the ten heroes of Moscow and nothing else of the file', () => {
    const out = buildLandmarks(g, plan.masonry!)!;
    expect(out.names.length).toBe(10);
    for (const n of ['Покровский собор', 'Колокольня Ивана Великого', 'Спасская башня', 'Никольская башня', 'Троицкая башня', 'Боровицкая башня', 'Водовзводная башня', 'Успенский собор', 'Архангельский собор']) expect(out.names).toContain(n);
    expect(isLandmark('Арсенал')).toBe(false);
    expect(isLandmark('Тайницкая башня')).toBe(false);
    const p = out.geometry.getAttribute('position').array;
    let low = Infinity;
    for (let k = 0; k < p.length; k++) expect(Number.isFinite(p[k]!)).toBe(true);
    for (let k = 0; k + 2 < p.length; k += 3) low = Math.min(low, p[k + 1]! - g.heightAt(p[k]!, p[k + 2]!));
    expect(low).toBeGreaterThan(-3);
    expect(p.length / 9).toBeLessThan(150000);
  });
  it('says on each card what is reconstruction and what a source says changed after 1812', () => {
    for (const n of plan.masonry!.buildings.map((b) => b.name).concat(plan.masonry!.towers.map((t) => t.name))) if (isLandmark(n)) expect(landmarkNote(n)).toMatch(/реконструкция/);
    expect(landmarkNote('Никольская башня')).toMatch(/Бартенев \(1912, с\. 173\)/);
    expect(landmarkNote('Успенский собор')).toMatch(/30 августа 1813/);
  });
  it('builds Petersburg\'s two models from a plan\'s names', () => {
    const out = buildLandmarks(g, { walls: [], towers: [], buildings: PETERSBURG.map((name, i) => ({ kind: 'hall' as const, name, x: i * 200, z: 0, yaw: 0, w: 20, l: 30, h: 12 })) })!;
    expect(out.names).toEqual([...PETERSBURG]);
    const p = out.geometry.getAttribute('position').array;
    let top = -Infinity;
    for (let k = 1; k < p.length; k += 3) top = Math.max(top, p[k]!);
    expect(top - g.heightAt(0, 0)).toBeGreaterThan(60);
  });
  it('builds the Kazan cathedral of Petersburg to its height with the cross, its colonnade toward the Nevsky', async () => {
    const pm = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!;
    const pg = await groundOf(pm);
    const pgr = new Ground(pm, pg.heights, pg.marks);
    const pp = readPlan(file(planOf(pm.files.ground)), pgr, '1812-08-01')!;
    const k = pp.masonry!.buildings.find((b) => b.name === 'Казанский собор')!;
    expect(isLandmark(k.name)).toBe(true);
    expect(landmarkNote(k.name)).toMatch(/Granville.*Пушкарёв.*реконструкция/s);
    const out = buildLandmarks(pgr, { walls: [], towers: [], buildings: [k] })!;
    expect(out.names).toEqual(['Казанский собор']);
    const p = out.geometry.getAttribute('position').array, foot = pgr.heightAt(k.x, k.z) - 0.6;
    let top = -Infinity, far = 0, side = 0;
    const c = Math.cos(k.yaw), s = Math.sin(k.yaw);
    for (let i = 0; i + 2 < p.length; i += 3) {
      top = Math.max(top, p[i + 1]!);
      const dx = p[i]! - k.x, dz = p[i + 2]! - k.z, v = s * dx - c * dz;
      far = Math.max(far, v); side = Math.min(side, v);
    }
    /* 33 sazhens 8 vershoks with the cross (Pushkarev, с. 174): the cross stands on the ball, not over or under it */
    expect(top - foot).toBeGreaterThan(70.6);
    expect(top - foot).toBeLessThan(71.0);
    /* the colonnade reaches to the street, sixty-odd metres from the dome to the north; the south portico some thirty-five */
    expect(far).toBeGreaterThan(62);
    expect(far).toBeLessThan(66);
    expect(-side).toBeGreaterThan(33);
    expect(-side).toBeLessThan(37);
    expect(p.length / 9).toBeLessThan(60000);
  });
  it('builds the works of St Isaac\'s and the heap of stone of 1825 inside their outlines, low over the ground', async () => {
    const pm = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!;
    const pg = await groundOf(pm);
    const pgr = new Ground(pm, pg.heights, pg.marks);
    const pp = readPlan(file(planOf(pm.files.ground)), pgr, '1825-12-26')!;
    for (const name of ['Стройка Исаакиевского собора', 'Склад камня для стройки собора']) {
      const k = pp.masonry!.buildings.find((b) => b.name === name)!;
      expect(isLandmark(name)).toBe(true);
      expect(landmarkNote(name)).toMatch(/Пресняков.*Корф.*реконструкция/s);
      const out = buildLandmarks(pgr, { walls: [], towers: [], buildings: [k] })!;
      const p = out.geometry.getAttribute('position').array, foot = pgr.heightAt(k.x, k.z) - 0.6;
      let top = -Infinity, x0 = Infinity, x1 = -Infinity;
      for (let i = 0; i + 2 < p.length; i += 3) { top = Math.max(top, p[i + 1]!); x0 = Math.min(x0, p[i]!); x1 = Math.max(x1, p[i]!); }
      const px = k.poly!.map((q) => q.x);
      expect(x0).toBeGreaterThan(Math.min(...px) - 1);
      expect(x1).toBeLessThan(Math.max(...px) + 1);
      /* the hoarding and heaps under 7 m; the works' timber hoists to 12.5 m */
      expect(top - foot).toBeLessThan(name.startsWith('Стройка') ? 14 : 7);
      expect(top - foot).toBeGreaterThan(2);
      expect(p.length / 9).toBeLessThan(30000);
    }
  });
});
