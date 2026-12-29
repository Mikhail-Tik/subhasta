/* Lane L, L-100: soldiers go round the trunks of trees. A wood as dense as the field's (field3d/trees.ts: a tree on every 42 m²) is laid out here,
   and men are put in it, stood in ranks and marched through. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { SHAPES } from '../src/field3d/neartrees';
import { treeGeometry, TREE_HEIGHT } from '../src/field3d/room/treekit';
import { asideOf, CELL, FAR, GIRTH, HOP, SIDE, trunkOf, Woods, WOODS_GLSL } from '../src/field3d/shared/woods';

const h = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const L: number[] = [];
for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) for (let t = 0; t < 15; t++) {
  const k = i * 100 + j, r = h(k * 0.37, t + 7.7), kind = r < 0.34 ? 0 : r < 0.46 ? 1 : r < 0.8 ? 2 : r < 0.9 ? 3 : 4;
  L.push(i * 25 + (((t % 4) + 0.15 + h(k, t * 1.31) * 0.7) / 4 - 0.5) * 25, j * 25 + ((Math.floor(t / 4) + 0.15 + h(t * 2.17, k) * 0.7) / 4 - 0.5) * 25, [22, 24, 19, 21, 17][kind]! * (0.72 + 0.5 * h(t, k * 0.11)), kind + 0.01 + h(k * 3.3, t) * 0.98);
}
const wood = { list: new Float32Array(L), count: L.length / 4, listed: 1, update() { /* it stands */ } };
const near = Array.from({ length: wood.count }, (_, i) => ({ x: L[i * 4]!, z: L[i * 4 + 1]!, r: trunkOf(L[i * 4 + 2]!, L[i * 4 + 3]!) })).filter((t) => Math.hypot(t.x, t.z) < 90);
const inside = (x: number, z: number): boolean => near.some((t) => Math.hypot(x - t.x, z - t.z) < t.r);
const stand = (x = 3, z = 5, above = 2): Woods => { const w = new Woods(wood); w.update(new THREE.Vector3(x, above, z), above); return w; };

describe('men among trees', () => {
  it('the trunks are as thick as the trees drawn round the walker', () => {
    SHAPES.forEach((tree, i) => {
      const g = treeGeometry(tree, 'leaf', 6), p = g.getAttribute('position'), leaf = g.getAttribute('leaf'), ix = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, k) => k), at: number[] = [];
      for (let k = 0; k < ix.length; k += 3) for (let e = 0; e < 3; e++) {
        const a = ix[k + e]!, b = ix[k + ((e + 1) % 3)]!, y0 = p.getY(a), y1 = p.getY(b);
        if (leaf.getX(a) > 0.1 || leaf.getX(b) > 0.1 || y0 === y1 || (y0 - 1) * (y1 - 1) > 0) continue;
        const q = (1 - y0) / (y1 - y0); at.push(Math.hypot(p.getX(a) + (p.getX(b) - p.getX(a)) * q, p.getZ(a) + (p.getZ(b) - p.getZ(a)) * q));
      }
      g.dispose();
      if (tree === 'shrub') { expect(GIRTH[i]).toBe(0); return; }
      const widest = Math.max(...at) / TREE_HEIGHT[tree], mid = at.sort((a, b) => a - b)[at.length >> 1]! / TREE_HEIGHT[tree];
      expect(GIRTH[i], tree).toBeGreaterThan(mid * 0.95); expect(GIRTH[i], tree).toBeLessThan(widest * 1.25);
    });
    expect(trunkOf(4, 5.4)).toBe(0); expect(trunkOf(20, 1.5)).toBeGreaterThan(0.25);
  });
  it('of those who stood inside a trunk not one in twenty is left', () => {
    const w = stand(), q = [0, 0]; let was = 0, now = 0;
    for (let s = 0; s < 40000; s++) { const x = (h(s, 2) - 0.5) * 120, z = (h(s, 3) - 0.5) * 120; if (inside(x, z)) was++; w.round(x, z, h(s, 1) * 6.28, false, q); if (inside(q[0]!, q[1]!)) now++; }
    /* the trunks of a wood are thinner since L-106: fewer stood inside them to begin with */
    expect(was).toBeGreaterThan(200); expect(now).toBeLessThan(was / 20); expect(w.spilt).toBeLessThan(20);
    w.dispose();
  });
  it('a file on the march bends round the trunk and is straight again: nobody is thrown aside, neighbours keep their order', () => {
    const w = stand(), q = [0, 0]; let fast = 0, most = 0, steps = 0, crossed = 0, pairs = 0;
    for (const yaw of [0, 0.7, 2.2]) { const C = Math.cos(yaw), S = Math.sin(yaw); let left: number[] = [];
      for (let f = -90; f <= 90; f++) { const side = f * 0.62, by: number[] = [];
        for (let s = -60; s <= 60; s += 0.125) { const x = C * side + S * s, z = S * side - C * s; w.round(x, z, yaw, false, q); by.push((q[0]! - x) * C + (q[1]! - z) * S); expect(Math.abs((q[0]! - x) * S - (q[1]! - z) * C)).toBeLessThan(1e-9); }
        /* 1.25 m/s: an eighth of a metre in a tenth of a second */
        by.forEach((b, k) => { most = Math.max(most, Math.abs(b)); if (k) { steps++; if (Math.abs(b - by[k - 1]!) / 0.1 > 1) fast++; } if (left.length) { pairs++; if (0.62 + b - left[k]! < 0.1) crossed++; } });
        left = by; } }
    expect(fast / steps).toBeLessThan(0.002); expect(most).toBeLessThan(2); expect(crossed / pairs).toBeLessThan(0.002);
    w.dispose();
  });
  it('one who shifts from foot to foot before a tree does not change sides', () => {
    const w = stand(), q = [0, 0], t = near.find((v) => Math.hypot(v.x, v.z) < 40 && v.r > 0.25)!, at: number[] = [];
    for (let k = 0; k <= 40; k++) { const sway = 0.12 * Math.sin(k * 0.3); w.round(t.x + 0.05 + sway, t.z + 0.1, 0, false, q, false, sway, 0); at.push(q[0]! - t.x); }
    expect(Math.min(...at)).toBeGreaterThan(t.r); expect(Math.max(...at) - Math.min(...at)).toBeLessThan(0.3);
    w.dispose();
  });
  it('the same place of the eye has the same men, however it came there; far off and from the air nobody goes round anything', () => {
    const a = stand(31, -17), b = stand(-200, 90), p = [0, 0], q = [0, 0];
    for (const x of [-120, -60, 0, 20]) b.update(new THREE.Vector3(x, 2, x / 3), 2);
    b.update(new THREE.Vector3(31, 2, -17), 2);
    for (let s = 0; s < 3000; s++) { const x = (h(s, 4) - 0.5) * 260, z = (h(s, 5) - 0.5) * 260; a.round(x, z, s, false, p); b.round(x, z, s, false, q); expect(q).toEqual(p); if (Math.hypot(x - 31, z + 17) > FAR) expect(p).toEqual([x, z]); }
    /* the sheet reaches past the farthest man who goes round a tree, wherever in its square the eye stands */
    expect((SIDE * CELL - HOP) / 2).toBeGreaterThanOrEqual(FAR);
    b.update(new THREE.Vector3(31, 300, -17), 300); const t = near[0]!; b.round(t.x + 0.1, t.z, 0, false, q); expect(q).toEqual([t.x + 0.1, t.z]);
    a.dispose(); b.dispose();
  });
  it('a horse needs more room than a man; the shader has the rule and its numbers', () => {
    expect(asideOf(0.3, true, 0.2, 0)).toBeGreaterThan(asideOf(0.3, false, 0.2, 0)); expect(asideOf(0.3, false, -0.2, 0)).toBe(-asideOf(0.3, false, 0.2, 0));
    expect(asideOf(0.3, false, 0.2, 5)).toBe(0); expect(asideOf(0.3, false, 3, 0)).toBe(0);
    expect(WOODS_GLSL).toContain('vec2 roundTrunks(vec2 p, vec2 sway, float yaw, bool horse)'); expect(WOODS_GLSL).not.toMatch(/undefined|NaN/);
  });
});
