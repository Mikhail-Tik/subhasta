/* The landmarks (field3d/landmarks.ts): every Moscow hero of the plan's file is drawn here and left out by works.ts; the
   geometry is finite and stands on the ground; each carries its card's words; Petersburg's two models build from a plan's names. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Ground, groundBytes, readGrounds } from '../src/field3d/ground';
import { buildLandmarks, isLandmark, landmarkNote, PETERSBURG } from '../src/field3d/landmarks';
import { readPlan } from '../src/field3d/plan1812';

const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const file = (f: string): unknown => JSON.parse(new TextDecoder().decode(readFileSync(join(__dirname, '..', '..', 'docs', 'img', 'relief', f)))) as unknown;
const { heights, marks } = groundBytes(file(m.files.ground));
const g = new Ground(m, heights, marks);
const plan = readPlan(file(m.files.ground.replace(/-ground\.json$/, '-plan1812.json')), g)!;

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
});
