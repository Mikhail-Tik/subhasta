/* F-42: the authentic plan of 1812 — the French survey of the field (Pressat, Chevrier, Regnault) — as a thing of the field
   beside Neelov's sheet of 1839, and its own drawing laid on the land (field3d/planlaid.ts). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { laidGeometry, PlanLaid, sheetBox } from '../src/field3d/planlaid';
import { MAP_1812_WOODS, SHAPES_FIELD1812 } from '../src/field3d/room/shapes/field1812';
import { isMap, MAP_LAYS } from '../src/field3d/things';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const src = (p: string): string => readFileSync(join(__dirname, '..', 'src', p), 'utf8');
const pkg = era1812 as unknown as SynchronyCartridge;
const thing = (pkg.fieldThings ?? []).find((t) => t.id === 'borodino-plan-1812')!;
const MONOGRAPH = 'a-a-paramonova-a-l-aleksandr-b41100';

describe('the plan of 1812 as a thing of the field (F-42)', () => {
  it('it lies beside Neelov\'s sheet, which stays; each lays its own on the land', () => {
    const maps = (pkg.fieldThings ?? []).filter((t) => isMap(t));
    expect(maps.map((t) => t.id)).toEqual(['borodino-map-neelov', 'borodino-plan-1812']);
    expect(MAP_LAYS).toEqual({ 'field-map': 'signs', 'field-map-1812': 'survey' });
    expect(thing.shape).toBe('field-map-1812'); expect(thing.battleId).toBe('borodino');
    expect(thing.action).toMatchObject({ label: 'Разложить на земле', undo: 'Свернуть план' });
  });

  it('its words stand on the study of 2023, read on the page; what is known only by the edition\'s annotation is marked S and said so', () => {
    expect(thing.provenance).toHaveLength(1);
    expect(thing.provenance[0]).toMatchObject({ sourceId: MONOGRAPH, certainty: 'V' });
    expect(thing.provenance[0]!.citationDetail).toMatch(/с\. 128, рис\. 90/); expect(thing.provenance[0]!.citationDetail).toMatch(/с\. 97–98/);
    expect(thing.caption).toMatch(/в 1812 году французскими инженерами-географами Пресса, Шеврие и Реньо/);
    /* the shares of the land are those the view's own «Вид и слои» gives from the same pages */
    const view = src('field3d/view.ts');
    for (const share of ['5,5 %', '35,4 %', '15,7 %', '41,7 %']) { expect(thing.detail, share).toContain(share); expect(view, share).toContain(share); }
    expect(thing.detail).toMatch(/В сборке не сам лист, а его леса/); expect(thing.detail).toMatch(/±59 м/); expect(thing.detail).toMatch(/схема, не факсимиле/);
    /* where the sheet was: by the annotation — S, with the DOI, and the card says the pages are not checked */
    expect(thing.kept?.how).toBe('ground');
    expect(thing.kept?.provenance?.[0]).toMatchObject({ sourceId: MONOGRAPH, certainty: 'S' });
    expect(thing.kept?.provenance?.[0]!.citationDetail).toMatch(/DOI 10\.34685\/k8351-1083-9997-r/);
    expect(thing.kept?.basis).toMatch(/По аннотации издания 2023 года/); expect(thing.kept?.basis).toMatch(/не сверены — отметка S/);
    /* a sheet surveyed after the battle did not lie at Napoleon's post on its day: the card says so, and whose choice the place is */
    expect(thing.placed).toMatch(/План снят после боя: в этот день его здесь не было/); expect(thing.placed).toMatch(/положена редакцией/);
    expect(thing.evidence).toBe('reconstruction');
  });

  it('the search is on record: what was found, what was seen and is not of 1812, what is still sought', () => {
    const rec = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'v97', 'plans_1812_search.json'), 'utf8')) as {
      found: { doi: string; source: string; facts: { flag: string }[] }[]; seen_not_1812: { what: string; rights?: string }[]; attempts: { host: string }[]; open: string[] };
    expect(rec.found[0]).toMatchObject({ doi: '10.34685/k8351-1083-9997-r', source: MONOGRAPH });
    expect(rec.found[0]!.facts.map((f) => f.flag).sort()).toEqual(['S', 'V']);
    expect(pkg.sources.some((s) => s.id === MONOGRAPH)).toBe(true);
    expect(rec.seen_not_1812.length).toBeGreaterThanOrEqual(4);
    expect(rec.attempts.map((a) => a.host)).toEqual(expect.arrayContaining(['www.loc.gov', 'gallica.bnf.fr', 'api.europeana.eu', 'www.prlib.ru']));
    expect(rec.open.join(' ')).toMatch(/кроки позиции при селе Бородине 25 августа 1812 г\./);
    /* no wiki among what was read */
    expect(JSON.stringify(rec)).not.toMatch(/wiki/i);
  });

  it('the sheet in the hand: a packet folded, and spread — the land it surveyed with its woods, a scheme of the survey\'s own cells', () => {
    expect(MAP_1812_WOODS).toHaveLength(20);
    for (const row of MAP_1812_WOODS) { expect(row).toHaveLength(22); expect(row).toMatch(/^[.+#]+$/); }
    /* about a third of the sheet is wood, as the survey's own count has it (33 % of the land it covers) */
    const all = MAP_1812_WOODS.join(''), dense = all.split('#').length - 1, some = all.split('+').length - 1;
    expect((dense + some * 0.35) / all.length).toBeGreaterThan(0.25); expect((dense + some * 0.35) / all.length).toBeLessThan(0.42);
    /* the great wood lies in the south of the sheet (by Utitsa), not in the north */
    const share = (rows: readonly string[]): number => rows.join('').split('#').length - 1;
    expect(share(MAP_1812_WOODS.slice(12))).toBeGreaterThan(share(MAP_1812_WOODS.slice(0, 8)) * 4);
    const folded = SHAPES_FIELD1812['field-map-1812']!(0), open = SHAPES_FIELD1812['field-map-1812']!(1);
    folded.computeBoundingBox(); open.computeBoundingBox();
    expect(open.boundingBox!.max.x - open.boundingBox!.min.x).toBeCloseTo(0.54, 2); expect(open.boundingBox!.max.z - open.boundingBox!.min.z).toBeCloseTo(0.52, 2);
    expect(folded.boundingBox!.max.x - folded.boundingBox!.min.x).toBeCloseTo(0.27, 2);
    expect(open.boundingBox!.max.y).toBeLessThan(0.006);
    folded.dispose(); open.dispose();
  });
});

describe('the sheet\'s own drawing on the land', () => {
  /* a ground of 8 × 6 cells, 20 m apart, sloping; the sheet covers a block of it and draws wood in one corner */
  const cols = 8, rows = 6, g = { cols, rows, x0: -70, z0: -50, dx: 20, dz: 20, heightAt: (x: number, z: number): number => 100 + x * 0.01 - z * 0.02 };
  const covered = new Uint8Array(cols * rows), wood = new Float32Array(cols * rows);
  for (let j = 1; j <= 3; j++) for (let i = 2; i <= 5; i++) covered[j * cols + i] = 1;
  wood[1 * cols + 2] = 1; wood[1 * cols + 3] = 0.8; wood[2 * cols + 2] = 0.6;
  /* a cell marked as wood outside the sheet is not the sheet's */
  wood[0] = 1;

  it('the box of the sheet, and a mesh on the ground\'s own cells with a cell of margin', () => {
    expect(sheetBox({ covered, wood }, cols, rows)).toEqual({ i0: 2, i1: 5, j0: 1, j1: 3 });
    expect(sheetBox({ covered: new Uint8Array(cols * rows), wood }, cols, rows)).toBeNull();
    expect(laidGeometry({ covered: new Uint8Array(cols * rows), wood }, g)).toBeNull();
    const geo = laidGeometry({ covered, wood }, g)!;
    const pos = geo.getAttribute('position'), on = geo.getAttribute('aOn'), w = geo.getAttribute('aWood');
    /* 6 × 5 corners: the box 4 × 3 and a cell round it */
    expect(pos.count).toBe(30);
    let covers = 0, woods = 0;
    for (let k = 0; k < pos.count; k++) {
      /* every corner stands on the land, at a cell of the grid */
      expect(pos.getY(k)).toBeCloseTo(g.heightAt(pos.getX(k), pos.getZ(k)), 4);
      expect((pos.getX(k) - g.x0) / g.dx % 1).toBeCloseTo(0, 6);
      covers += on.getX(k); if (w.getX(k) > 0) { woods++; expect(on.getX(k)).toBe(1); }
    }
    expect(covers).toBe(12); expect(woods).toBe(3);
    /* triangles only where a corner is on the sheet: here every cell of the margin touches it */
    expect(geo.getIndex()!.count).toBe(5 * 4 * 6);
    geo.dispose();
  });

  it('it comes up as the sheet is spread and fades as it is folded; then it may be thrown away', () => {
    const u = (v: unknown) => ({ value: v });
    const laid = new PlanLaid(laidGeometry({ covered, wood }, g)!, { uLand: u(null), uGrid: u(null), uEye: u(null), uTreeR: u(1100), uFog: u(null), uFogDensity: u(0) });
    expect(laid.shown).toBe(0);
    expect(laid.update(0.3, true)).toBe(true); expect(laid.shown).toBeCloseTo(1 / 3, 5); expect(laid.mesh.visible).toBe(true);
    for (let i = 0; i < 5; i++) laid.update(0.3, true);
    expect(laid.shown).toBe(1);
    expect(laid.update(0.25, false)).toBe(true); expect(laid.shown).toBeCloseTo(0.5, 5);
    expect(laid.update(0.25, false)).toBe(false); expect(laid.shown).toBe(0);
    /* one mesh, one draw call; it writes no depth and reads the terrain's own uniforms */
    const m = laid.mesh.material as unknown as { transparent: boolean; depthWrite: boolean; uniforms: Record<string, unknown> };
    expect(m.transparent).toBe(true); expect(m.depthWrite).toBe(false);
    expect(Object.keys(m.uniforms).sort()).toEqual(['uEye', 'uFog', 'uFogDensity', 'uGrid', 'uK', 'uLand', 'uTreeR']);
    laid.dispose();
  });

  it('it follows the land as the land is drawn: the far wood\'s canopy lifts it by the terrain\'s own rule', () => {
    const laid = src('field3d/planlaid.ts'), ground = src('field3d/ground.ts');
    const rule = 'smoothstep(0.4, 0.85, wood) * 18.0 * smoothstep(uTreeR * 0.78, uTreeR * 1.02, d)';
    expect(ground).toContain(rule); expect(laid).toContain(rule);
    expect(laid).toMatch(/if \(vOn < 0\.02\) discard;/);
  });

  it('the view lays it while the plan of 1812 is spread, and throws it away when it has faded or the place closes', () => {
    const view = src('field3d/view.ts');
    expect(view).toMatch(/const sheet = !!things\.spreadOf\('survey'\) && !this\.tactics, sv = this\.plan\?\.survey \?\? null;/);
    expect(view).toMatch(/if \(geo\) \{ this\.surveyLaid = new PlanLaid\(geo, this\.terrainMat\.uniforms\); this\.scene\.add\(this\.surveyLaid\.mesh\); \}/);
    expect(view).toMatch(/if \(this\.surveyLaid && !this\.surveyLaid\.update\(dt, sheet\)\) \{ this\.scene\.remove\(this\.surveyLaid\.mesh\); this\.surveyLaid\.dispose\(\); this\.surveyLaid = null; \}/);
    expect(view.match(/this\.surveyLaid\.dispose\(\); this\.surveyLaid = null;/g)!.length).toBe(2);
    /* Neelov's sheet lays the signs of the troops, as before */
    expect(view).toMatch(/const spread = !this\.tactics && !!this\.things\?\.spreadOf\('signs'\) && !!this\.ground;/);
  });
});
