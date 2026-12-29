/* Lane L, L-62: near by, hair, beards and brows end in strands and not in the cut edge of a sheet; the skin of a face knows its eyes, years and shave. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BROW, clothColor, clothPars, faceCode, STUFF } from '../src/field3d/room/cloth';
import { atDetail, beardOf, brows, faceOf, hairOf, moustacheOf } from '../src/field3d/room/figure';
import { buildFigure, buildPeople } from '../src/field3d/room/people';
import type { Dress, Figure } from '../src/types/sandbox';

const thinOf = (g: THREE.BufferGeometry): number[] => Array.from((g.getAttribute('thin') as THREE.BufferAttribute).array);
const person = (dress: Dress, id: string): Figure => ({ id, dress, pose: 'stand', at: [0, 0], turn: 0, height: 1.7, basis: 'test' }) as unknown as Figure;

describe('the line of the hair', () => {
  it('thins out to nothing at its edge and is whole over the crown, for every cut and age', () => {
    for (const style of [{}, { temple: 1 }, { bald: 0.7, temple: 0.6 }, { crown: 1 }, { burn: 1, burnW: 0.5 }, { fringe: 1 }]) for (const cut of ['short', 'long', 'bun'] as const) for (const seed of [2, 17, 41]) {
      const g = atDetail(1, () => hairOf(cut, faceOf(seed), seed, style, true))[0]!, thin = thinOf(g), cols = thin.length / 21; /* (P-16: 20 rows near by, so that the crown is a dome) */
      expect(cols % 1).toBe(0);
      for (const t of thin) { expect(t).toBeGreaterThanOrEqual(0); expect(t).toBeLessThanOrEqual(1); }
      /* the whole first row is its edge: no straight cut can be seen there */
      for (let i = 0; i < cols; i++) expect(thin[i]).toBe(1);
      /* half of the sheet and more is thick hair */
      expect(thin.filter((t) => t < 0.02).length / thin.length).toBeGreaterThan('crown' in style ? 0.2 : 0.5);
    }
  });
  it('is drawn by strands only where the figure is built for the near view; a wig keeps its edge', () => {
    expect(atDetail(0.6, () => hairOf('short', faceOf(3), 3))[0]!.getAttribute('thin')).toBeUndefined();
    expect(atDetail(1, () => hairOf('wig', faceOf(3), 3))[0]!.getAttribute('thin')).toBeUndefined();
  });
  it('beard, moustache and brows end the same way, the brows marked as brows', () => {
    const f = faceOf(5), sheets = atDetail(1, () => beardOf(f, 0.05, 5)), tash = atDetail(1, () => moustacheOf(f, 1, 5));
    expect(sheets.length).toBe(2);
    for (const g of [...sheets, tash]) { const t = thinOf(g); expect(Math.max(...t)).toBe(1); expect(Math.min(...t)).toBeLessThan(0.05); }
    const pair = atDetail(1, () => brows(f, 5));
    expect(pair.length).toBe(2);
    for (const g of pair) { const t = thinOf(g); expect(Math.min(...t)).toBeGreaterThanOrEqual(BROW); expect(Math.min(...t)).toBeLessThan(BROW + 0.3); expect(Math.max(...t)).toBe(BROW + 1); }
  });
});

describe('a figure near by', () => {
  it('carries the thinness on its hair and the mark of the face on the skin of its head, and nothing else there', () => {
    for (const dress of ['peasant-19c', 'general-1812', 'rus-woman', 'frockcoat-19c'] as const) {
      const g = atDetail(1, () => buildFigure(person(dress, 'someone'), 0, 0, null)), st = g.getAttribute('aStuff'), p = g.getAttribute('position'); let faces = 0, edge = 0;
      for (let i = 0; i < st.count; i++) {
        const s = Math.round(st.getX(i)), y = st.getY(i);
        if (s === STUFF.hair) { expect(y).toBeLessThanOrEqual(BROW + 1); if (y > 0.5 && y <= 1) edge++; }
        else if (y > 6) { expect(s).toBe(STUFF.skin); expect(p.getY(i)).toBeGreaterThan(1.3); faces++; const eyes = Math.floor(y / 100); expect(eyes).toBeGreaterThan(1480); expect(eyes).toBeLessThan(1640); }
      }
      expect(faces).toBeGreaterThan(100); if (dress !== 'rus-woman') expect(edge).toBeGreaterThan(10);
    }
  });
  it('a face says where its eyes are, its years and its shave in one number a float keeps whole', () => {
    for (const [eyes, old, shave] of [[1.588, 1, 0.5], [1.603, 0.12, 0], [1.571, 0, 1]] as const) {
      const c = Math.fround(faceCode(eyes, old, shave));
      expect(Math.floor(c / 100)).toBe(Math.round(eyes * 1000)); expect(Math.floor((c % 100) / 10) / 9).toBeCloseTo(old, 0.9); expect((c % 10) / 9).toBeCloseTo(shave, 0.9);
    }
  });
  it('its edges are smoothed by the samples of a pixel; the light figure far off has no strands to draw', () => {
    const p = buildPeople([person('peasant-19c', 'someone')])!, near = p.mesh.material as THREE.MeshStandardMaterial, far = (p.mesh.children.find((c) => c.name === 'Люди вдали') as THREE.Mesh).material as THREE.MeshStandardMaterial;
    expect(near.alphaToCoverage).toBe(true); expect(far.alphaToCoverage).toBe(false); expect(near.transparent).toBe(false);
    expect(clothColor(true, 9)).toContain('discard'); expect(clothColor(false, 9)).toBe(''); expect(clothPars(false)).not.toContain('clYears');
  });
});
