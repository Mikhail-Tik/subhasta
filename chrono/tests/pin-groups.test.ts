/* A-32: doors of the time machine that stand close on the screen gather under one flag with their count, and a touch on the flag
   lays them out in a column, each its own door: no place is lost, none lies under another. */
import { describe, expect, it, beforeAll } from 'vitest';
import * as THREE from 'three';
import { llToVec } from '../src/core/math';

class FakeEl {
  children: FakeEl[] = []; parent: FakeEl | null = null; textContent = ''; type = ''; className = '';
  style: Record<string, string> & { setProperty(k: string, v: string): void } = Object.assign({}, { setProperty(this: Record<string, string>, k: string, v: string) { this[k] = v; } }) as never;
  attrs: Record<string, string> = {}; listeners: Record<string, ((e: unknown) => void)[]> = {};
  private cls = new Set<string>();
  classList = { add: (c: string) => this.cls.add(c), remove: (c: string) => this.cls.delete(c), contains: (c: string) => this.cls.has(c),
    toggle: (c: string, on?: boolean) => { const v = on ?? !this.cls.has(c); if (v) this.cls.add(c); else this.cls.delete(c); return v; } };
  constructor(public tag: string) {}
  has(c: string): boolean { return this.cls.has(c) || this.className.split(' ').includes(c); }
  append(...els: FakeEl[]): void { for (const e of els) { e.parent = this; this.children.push(e); } }
  remove(): void { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); }
  setAttribute(k: string, v: string): void { this.attrs[k] = v; }
  addEventListener(k: string, f: (e: unknown) => void): void { (this.listeners[k] ??= []).push(f); }
  click(): void { for (const f of this.listeners.click ?? []) f({ stopPropagation() {} }); }
  querySelector(sel: string): FakeEl | null { return this.children.find((c) => c.tag === sel) ?? null; }
  getBoundingClientRect(): { width: number; height: number } { return { width: 120, height: 24 }; }
}

beforeAll(() => { (globalThis as { document?: unknown }).document = { createElement: (t: string) => new FakeEl(t) }; });

function camAt(lat: number, lng: number, dist: number): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(40, 1920 / 1080, 0.001, 10);
  const [x, y, z] = llToVec(lat, lng);
  cam.position.set(x * dist, y * dist, z * dist); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return cam;
}

describe('pins near Moscow gather under one flag (A-32)', async () => {
  const { Pins } = await import('../src/globe/pins');
  const doors = [
    { id: 'tm:fili', name: 'Совет в Филях', lat: 55.745, lng: 37.48 },
    { id: 'tm:poklonnaya', name: 'Поклонная гора', lat: 55.735, lng: 37.5 },
    { id: 'tm:petrovsky', name: 'Петровский дворец', lat: 55.79, lng: 37.56 },
    { id: 'tm:tarutino', name: 'Тарутинский лагерь', lat: 55.0, lng: 36.98 },
  ].map((d) => ({ ...d, count: 0, badge: '1812', kind: 'time' as const }));

  it('three doors a few pixels apart take one flag with their count; the far one keeps its own', () => {
    const root = new FakeEl('div'), picked: string[] = []; let redraws = 0;
    const pins = new Pins(root as never, (id) => picked.push(id), () => { redraws++; });
    pins.set(doors, null);
    pins.update(camAt(55.6, 37.3, 1.15), 1920, 1080, 1, []);
    const shown = root.children.filter((e) => e.has('cg-pin-on'));
    const group = root.children.find((e) => e.has('cg-pin-group'));
    expect(group, 'a flag for the close doors').toBeTruthy();
    expect(group!.has('cg-pin-on')).toBe(true);
    expect(group!.querySelector('span')!.textContent).toBe('3 места 1:1');
    const names = shown.map((e) => e.querySelector('span')?.textContent);
    expect(names).toContain('Тарутинский лагерь');
    expect(names).not.toContain('Совет в Филях');
    /* opened, every door of the flag is there and answers its touch */
    group!.click();
    expect(redraws).toBe(1);
    pins.update(camAt(55.6, 37.3, 1.15), 1920, 1080, 1, []);
    const open = root.children.filter((e) => e.has('cg-pin-on')).map((e) => e.querySelector('span')?.textContent);
    for (const n of ['Совет в Филях', 'Поклонная гора', 'Петровский дворец', 'Тарутинский лагерь']) expect(open).toContain(n);
    root.children.find((e) => e.querySelector('span')?.textContent === 'Поклонная гора')!.click();
    expect(picked).toEqual(['tm:poklonnaya']);
  });

  it('close up, where the doors stand apart, each has its own flag again', () => {
    const root = new FakeEl('div');
    const pins = new Pins(root as never, () => {});
    pins.set(doors, null);
    pins.update(camAt(55.76, 37.52, 1.003), 1920, 1080, 1, []);
    const group = root.children.find((e) => e.has('cg-pin-group'));
    expect(!group || !group.has('cg-pin-on')).toBe(true);
  });
});
