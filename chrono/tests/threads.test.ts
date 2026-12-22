/* L-16: the threads from the scene's place to the places of its «В это же время». */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { sampleFrame } from '../src/core/frame';
import { sameTimeOf } from '../src/core/sametime';
import { MAX_THREADS, OPEN_ALL, Threads, threadAt } from '../src/globe/threads';

const ix = loadEra(era1812);
const node = (): Record<string, unknown> => ({ className: '', textContent: '', offsetWidth: 90, offsetHeight: 12, style: {}, setAttribute() {}, append() {}, remove() {}, classList: { toggle() {} } });
const still = { flight: 0, titles: 1 };

describe('the threads of synchrony', () => {
  beforeAll(() => { vi.stubGlobal('document', { createElement: node }); });
  afterAll(() => { vi.unstubAllGlobals(); });

  it('go to the very places the ribbon speaks of, one draw call for all', () => {
    const t = new Threads(node() as unknown as HTMLElement, ix);
    let drawn = 0;
    for (const key of ix.beats) {
      const frame = sampleFrame(ix, key.t + 1e-6);
      t.update(frame, 1600, 900, false);
      expect(t.places).toEqual(sameTimeOf(ix, frame.day, frame.where.coord ?? frame.at, frame.chapterIndex, MAX_THREADS).filter((l) => l.at).map((l) => l.place));
      expect(t.places.length).toBeLessThanOrEqual(MAX_THREADS);
      const p = t.mesh.geometry.getAttribute('position');
      for (let i = 0; i < p.count; i += 7) expect(Math.hypot(p.getX(i), p.getY(i), p.getZ(i))).toBeGreaterThan(1);
      if (t.mesh.visible) drawn++;
    }
    expect(drawn).toBeGreaterThan(ix.beats.length * 0.7);
    t.update(sampleFrame(ix, 0), 1600, 900, true);
    expect(t.mesh.visible).toBe(false);
    t.dispose();
  });
  it('leave a taken place to its owner: a name never lies on another', () => {
    const t = new Threads(node() as unknown as HTMLElement, ix), frame = sampleFrame(ix, 0), camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.004, 400);
    camera.position.set(3, 2.6, 0); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    t.update(frame, 1600, 900, false);
    expect(t.label(camera, 1600, 900, [{ x: 0, y: 0, w: 1600, h: 900 }])).toEqual([]);
    for (const b of t.label(camera, 1600, 900, [])) { expect(b.x).toBeGreaterThanOrEqual(16); expect(b.x + b.w).toBeLessThanOrEqual(1584); }
    t.dispose();
  });
  it('run out as the titles come in, whole while the scene is held, out with the titles; the same frame, the same thread', () => {
    let last = 0;
    for (let k = 0; k <= 20; k++) { const s = threadAt({ flight: 0.8, held: 1, titles: k / 20 }, 0); expect(s.grow).toBeGreaterThanOrEqual(last); last = s.grow; }
    expect(last).toBe(1);
    for (const held of [0, 0.5, 1]) for (const k of [0, 1]) expect(threadAt({ ...still, held }, k)).toMatchObject({ grow: 1, light: 1 });
    expect(threadAt({ flight: 0.3, held: 1, titles: 0 }, 0).light).toBe(0);
    expect(threadAt({ ...still, held: 0 }, 0).spark).toBe(-1);                     // a paused jump: no spark stands on the way
    expect(threadAt({ ...still, held: 0.4 }, 0).spark).toBeGreaterThan(0);
  });
  it('in the cold open light one after the other, and are all out before the camera rests', () => {
    expect(threadAt({ ...still, held: 0 }, 0, 6).grow).toBe(0);
    expect(threadAt({ ...still, held: 0 }, 0, 10).grow).toBeGreaterThan(threadAt({ ...still, held: 0 }, 1, 10).grow);
    expect(threadAt({ ...still, held: 0 }, 1, OPEN_ALL).grow).toBe(1); expect(OPEN_ALL).toBeLessThan(16);
  });
});
