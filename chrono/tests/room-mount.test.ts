/* A place that fails while it is being built must give the globe back (board task F-1): what a place borrows and how it is
   returned (field3d/shared/borrow.ts), and every registered 1:1 scene built from its data, part by part, without an error. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { borrow, placeBuildError, PLACE_BUILD_ERROR, type LentRenderer } from '../src/field3d/shared/borrow';
import { buildFabric } from '../src/field3d/room/fabric';
import { buildOutdoors } from '../src/field3d/room/nature';
import { buildPeople } from '../src/field3d/room/people';
import { buildSkyline } from '../src/field3d/room/atmosphere';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

/* The page as the test needs it: elements with children, attributes, a class, a style and data marks (the tests run without a browser). */
class El {
  children: El[] = []; parentElement: El | null = null;
  hidden = false; inert = false; className = '';
  style = { cssText: '' }; dataset: Record<string, string> = {};
  private attrs = new Map<string, string>();
  constructor(readonly name: string) {}
  getAttribute(n: string): string | null { return this.attrs.get(n) ?? null; }
  setAttribute(n: string, v: string): void { this.attrs.set(n, v); }
  removeAttribute(n: string): void { this.attrs.delete(n); }
  remove(): void { const p = this.parentElement; if (p) p.children = p.children.filter((c) => c !== this); this.parentElement = null; }
  append(...kids: El[]): void { for (const k of kids) { k.remove(); k.parentElement = this; this.children.push(k); } }
  prepend(k: El): void { k.remove(); k.parentElement = this; this.children.unshift(k); }
}
function page() {
  const body = new El('body'), root = new El('globe-root'), rail = new El('rail'), canvas = new El('canvas');
  body.append(root, rail); root.append(canvas);
  canvas.className = 'cg-canvas'; canvas.setAttribute('aria-label', 'Глобус'); canvas.dataset.frame = '7';
  const calls: string[] = [];
  const renderer = {
    domElement: canvas, shadowMap: { enabled: false, type: 1, autoUpdate: true, needsUpdate: false }, info: { autoReset: false },
    setRenderTarget: () => { calls.push('target'); }, renderLists: { dispose: () => { calls.push('lists'); } },
  };
  return { body, root, rail, canvas, renderer, calls, doc: { title: 'Отечественная война 1812 года' } };
}
const as = <T,>(x: unknown): T => x as T;

describe('what a place borrows from the globe (field3d/shared/borrow.ts)', () => {
  it('gives everything back when a place fails half-way through its building', () => {
    const p = page();
    const loan = borrow(as<LentRenderer>(p.renderer), as<HTMLElement>(p.body), p.doc);
    /* a scene on its way in, as field3d/room/index.ts and pilot/index.ts do it — and then it throws */
    const host = new El('rm-host');
    p.doc.title = 'Совет в Филях · 1812';
    p.body.append(host);
    p.canvas.className = ''; p.canvas.style.cssText = 'position:absolute;inset:0';
    p.canvas.setAttribute('aria-label', 'Сцена'); p.canvas.setAttribute('tabindex', '0'); p.canvas.dataset.view = 'yard';
    p.root.hidden = p.root.inert = true;
    Object.assign(p.renderer.shadowMap, { enabled: true, type: 2, autoUpdate: false });
    p.renderer.info.autoReset = true;
    host.append(p.canvas);

    loan.giveBack();
    expect(p.canvas.parentElement).toBe(p.root);
    expect(p.root.children[0]).toBe(p.canvas);
    expect([p.root.hidden, p.root.inert]).toEqual([false, false]);
    expect(p.body.children).toEqual([p.root, p.rail]);             /* the scene's host is gone; what stood there before stays */
    expect(p.canvas.className).toBe('cg-canvas');
    expect(p.canvas.style.cssText).toBe('');
    expect(p.canvas.getAttribute('aria-label')).toBe('Глобус');
    expect(p.canvas.getAttribute('tabindex')).toBeNull();
    expect(p.canvas.dataset).toEqual({ frame: '7' });              /* the scene's marks go, the globe's stay */
    expect(p.renderer.shadowMap).toEqual({ enabled: false, type: 1, autoUpdate: true, needsUpdate: false });
    expect(p.renderer.info.autoReset).toBe(false);
    expect(p.calls).toEqual(['target', 'lists']);
    expect(p.doc.title).toBe('Отечественная война 1812 года');
  });

  it('is safe to call twice, and touches nothing a place did not change', () => {
    const p = page();
    const loan = borrow(as<LentRenderer>(p.renderer), as<HTMLElement>(p.body), p.doc);
    loan.giveBack();
    p.doc.title = 'после'; p.canvas.className = 'later';
    loan.giveBack();
    expect(p.doc.title).toBe('после');
    expect(p.canvas.className).toBe('later');
    expect(p.calls).toEqual(['target', 'lists']);
    expect(p.body.children).toEqual([p.root, p.rail]);
  });

  it('names the failure, so that the page can say it in its own words', () => {
    const cause = new TypeError('size is not iterable');
    const e = placeBuildError(cause);
    expect(e.name).toBe(PLACE_BUILD_ERROR);
    expect(e.cause).toBe(cause);
    expect(e.message).toContain('size is not iterable');
    expect(placeBuildError('строка').message).toContain('строка');
  });
});

describe('every registered 1:1 scene builds from its data', () => {
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    it(`${id}: the fabric, the outdoors, the people and the skyline build and are disposed without an error`, async () => {
      const scene = await load();
      const fabric = buildFabric(scene.fabric, true, scene.view ?? 'city');
      let meshes = 0, bad = 0;
      fabric.group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        meshes++;
        /* a part with a bad size (NaN, no number) would give a geometry with no extent: the scene would open on a hole */
        const pos = m.geometry.getAttribute('position');
        if (!pos || pos.count === 0) { bad++; return; }
        m.geometry.computeBoundingSphere();
        if (!Number.isFinite(m.geometry.boundingSphere!.radius)) bad++;
      });
      expect(meshes, 'the scene has a fabric').toBeGreaterThan(0);
      expect(bad, 'geometries with no extent').toBe(0);
      const outdoors = buildOutdoors(scene);
      const people = buildPeople(scene.people ?? []);
      const skyline = buildSkyline(scene.skyline ?? []);
      skyline?.dispose(); people?.dispose(); outdoors?.dispose(); fabric.dispose();
    });
  }
});
