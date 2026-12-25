/* P-13: the detailed heads are drawn apart from the figures, for the few nearest to the eye; our own face gives way to them there */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildPeople, FINE, FINE_MOST } from '../src/field3d/room/people';
import { BONES, ROW } from '../src/field3d/room/skeleton';
import type { Figure } from '../src/types/sandbox';

const IDS = ['kutuzov', 'napoleon', 'bagration', 'barclay', 'ermolov', 'raevsky', 'dokhturov', 'konovnitsyn', 'toll'];
const row = (gap: number): Figure[] => IDS.map((id, i) => ({ id, space: 'izba', dress: 'general-1812', pose: 'stand', at: [i * gap, 0], turn: 0, note: { text: id } }) as unknown as Figure);
/* the people seen once from an eye at `x` on the row's line, looking along it, then chosen by at the next update */
function seen(gap: number, x: number) {
  const p = buildPeople(row(gap), { year: 1812 })!, cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 100);
  cam.position.set(x, 1.6, 0); cam.lookAt(x + 1, 1.6, 0); cam.updateMatrixWorld();
  p.update(2, 'izba', new Set());
  (p.mesh.onBeforeRender as unknown as (r: unknown, s: unknown, c: THREE.Camera) => void)(null, new THREE.Scene(), cam);
  for (let k = 0; k < IDS.length + 2; k++) p.update(2 + k / 60, 'izba', new Set());
  const sh = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>', fragmentShader: '' };
  (p.mesh.material as THREE.Material).onBeforeCompile(sh as never, null as never);
  const rows = (sh.uniforms.uBones!.value as THREE.DataTexture).image.data as Float32Array;
  const heads = p.mesh.children.filter((c) => c.name === 'Лицо вблизи') as THREE.Mesh[];
  const drawn = (i: number): boolean => rows[4 * (ROW * i + 3 * BONES) + 1]! < 0;
  return { p, heads, drawn, sh };
}

describe('the detailed heads (P-13)', () => {
  it('are not part of the figures: our own face is there, marked to give way', () => {
    const p = buildPeople(row(12), { year: 1812 })!, g = p.mesh.geometry, face = g.getAttribute('aFace').array, fig = g.getAttribute('aFig').array;
    for (let k = 0; k < IDS.length; k++) {
      let plain = 0, fine = 0;
      for (let i = 0; i < fig.length; i++) if (fig[i] === k) { if (face[i] === 1) plain++; else if (face[i] === 2) fine++; }
      expect(plain, IDS[k]).toBeGreaterThan(1000);
      expect(fine, IDS[k]).toBe(0);
    }
    p.dispose();
  });
  it('are drawn for the nearest few in front of the eye, and our own face gives way there', () => {
    const { p, heads, drawn } = seen(1, -1.2);
    const shown = heads.filter((m) => m.visible);
    expect(shown.length).toBe(Math.min(FINE_MOST, IDS.filter((_, i) => i + 1.2 < FINE).length));
    IDS.forEach((id, i) => expect(drawn(i), id).toBe(i < FINE_MOST && i + 1.2 < FINE));
    for (const m of heads) { expect(m.material).toBe(p.mesh.material); expect(m.frustumCulled).toBe(false); expect(m.castShadow).toBe(false); }
    p.dispose();
  });
  it('are not drawn behind the eye nor far off', () => {
    const behind = seen(1, 10.2);
    expect(behind.heads.filter((m) => m.visible).length).toBe(0);
    IDS.forEach((_, i) => expect(behind.drawn(i)).toBe(false));
    behind.p.dispose();
    const far = seen(12, -FINE - 1);
    expect(far.heads.filter((m) => m.visible).length).toBe(0);
    far.p.dispose();
  });
  it('are made all at once for a stand, and the shader lets our own face give way only near by', () => {
    const p = buildPeople(row(12), { year: 1812 })!;
    p.fineNow();
    expect(p.mesh.children.filter((c) => c.name === 'Лицо вблизи').length).toBe(IDS.length);
    const sh = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>', fragmentShader: '' };
    (p.mesh.material as THREE.Material).onBeforeCompile(sh as never, null as never);
    expect(sh.vertexShader).toContain('attribute float aFace;');
    expect(sh.vertexShader).toMatch(/aFace < \.5 \|\| \(aFace > 1\.5\) == \(boneAt\(int\(aFig \+ \.5\), \d+\)\.y < 0\.\)/);
    p.dispose();
  });
});

describe('the detailed heads of nameless men (P-14)', () => {
  it('a shaven grown man of no record has one; one with a beard or a moustache, a woman and a child have none', () => {
    const who = (id: string, dress: string, extra: Partial<Figure> = {}): Figure => ({ id, space: 'izba', dress, pose: 'stand', at: [0, 0], turn: 0, note: { text: id }, ...extra }) as unknown as Figure;
    const figs = [who('adj-a', 'general-1812'), who('mil-a', 'militia-1812'), who('gren-a', 'grenadier-1812')].map((f, i) => ({ ...f, at: [i * 12, 0] as [number, number] }));
    const p = buildPeople(figs, { year: 1812 })!;
    p.fineNow();
    const made = new Set((p.mesh.children.filter((c) => c.name === 'Лицо вблизи') as THREE.Mesh[]).map((m) => (m.geometry.getAttribute('aFig').array as Float32Array)[0]));
    expect(made.has(0)).toBe(true);
    expect(made.has(1)).toBe(false);
    expect(made.has(2)).toBe(false);
    p.dispose();
  });
});
