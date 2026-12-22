/* BOARD L-24: a lit window of a house is a candle behind the pane, seen from the street at dusk (field3d/room/fabric.ts). */
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { LIT_GLOW, PANE_GLOW } from '../src/field3d/room/architecture';
import { buildFabric } from '../src/field3d/room/fabric';

const glowOf = (glow: number, at: number): { y: number; k: number }[] => {
  const built = buildFabric({ measure: { text: 'проверка' } as never, reconstructed: [], parts: [{ kind: 'box', material: 'glass', at: [0, at, 0], size: [0.8, 1.2, 0.04], glow }] }, false), out: { y: number; k: number }[] = [];
  built.group.traverse((o) => {
    const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined, k = g?.getAttribute('glow'), p = g?.getAttribute('position');
    if (k && p) for (let i = 0; i < k.count; i++) out.push({ y: p.getY(i), k: k.getX(i) });
  });
  return out;
};

describe('a lit window', () => {
  it('is brightest at the sill, where the candle stands, and stays inside the marks the shader knows a lit pane by', () => {
    const v = glowOf(LIT_GLOW, 1), low = Math.min(...v.map((e) => e.y)), high = Math.max(...v.map((e) => e.y));
    expect(v.length).toBeGreaterThan(0); expect(high - low).toBeCloseTo(1.2);
    for (const e of v) { expect(e.k).toBeGreaterThan(0.27); expect(e.k).toBeLessThan(0.33); expect(e.k > LIT_GLOW).toBe(e.y < (low + high) / 2); }
  });
  it('leaves an unlit pane as it was: one glow, outside those marks', () => {
    for (const e of glowOf(PANE_GLOW, 1)) { expect(e.k).toBeCloseTo(PANE_GLOW); expect(e.k).toBeLessThan(0.27); }
  });
});
