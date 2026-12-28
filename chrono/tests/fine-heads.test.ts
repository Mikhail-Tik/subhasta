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
  it('a grown man of no record has one, shaven or not (P-15: the beard and the moustache are laid on it)', () => {
    const who = (id: string, dress: string, extra: Partial<Figure> = {}): Figure => ({ id, space: 'izba', dress, pose: 'stand', at: [0, 0], turn: 0, note: { text: id }, ...extra }) as unknown as Figure;
    const figs = [who('adj-a', 'general-1812'), who('mil-a', 'militia-1812'), who('gren-a', 'grenadier-1812')].map((f, i) => ({ ...f, at: [i * 12, 0] as [number, number] }));
    const p = buildPeople(figs, { year: 1812 })!;
    p.fineNow();
    const made = new Set((p.mesh.children.filter((c) => c.name === 'Лицо вблизи') as THREE.Mesh[]).map((m) => (m.geometry.getAttribute('aFig').array as Float32Array)[0]));
    expect(made.has(0)).toBe(true);
    expect(made.has(1)).toBe(true);
    expect(made.has(2)).toBe(true);
    p.dispose();
  });
});

describe('the set «a person near by» (P-15)', () => {
  const who = (id: string, dress: string, i: number): Figure => ({ id, space: 'izba', dress, pose: 'stand', at: [i * 12, 0], turn: 0, note: { text: id } }) as unknown as Figure;
  const heads = (figs: Figure[]): Map<number, THREE.BufferGeometry> => {
    const p = buildPeople(figs, { year: 1812 })!;
    p.fineNow();
    return new Map((p.mesh.children.filter((c) => c.name === 'Лицо вблизи') as THREE.Mesh[]).map((m) => [(m.geometry.getAttribute('aFig').array as Float32Array)[0]!, m.geometry]));
  };
  it('a woman has a detailed head of her own, a woman\'s, standing on her own eyes; a child has none', () => {
    const got = heads([who('wom-a', 'gown-1820s', 0), who('wom-b', 'rus-woman', 1), { ...who('kid-a', 'peasant-19c', 2), height: 1.1 } as Figure]);
    expect(got.has(0) && got.has(1)).toBe(true);
    expect(got.has(2)).toBe(false);
    for (const k of [0, 1]) {
      const g = got.get(k)!, pos = g.getAttribute('position').array as Float32Array, st = g.getAttribute('aStuff').array as Float32Array;
      let lo = 9, hi = -9;
      for (let i = 0; i < pos.length / 3; i++) if (st[3 * i] === 0) { lo = Math.min(lo, pos[3 * i + 1]!); hi = Math.max(hi, pos[3 * i + 1]!); }
      /* the head between the collar and the crown of a woman of about 1.6 m, not some ten centimetres lower */
      expect(lo).toBeGreaterThan(1.25);
      expect(hi).toBeLessThan(1.75);
      expect(hi).toBeGreaterThan(1.5);
    }
  });
  it('a beard is laid on the detailed head: hair on its jaw, in front of its skin', () => {
    const g = heads([who('old-a', 'peasant-19c', 0)]).get(0)!, pos = g.getAttribute('position').array as Float32Array, st = g.getAttribute('aStuff').array as Float32Array;
    let beard = 0, skinFront = 0;
    for (let i = 0; i < pos.length / 3; i++) {
      const y = pos[3 * i + 1]!, z = pos[3 * i + 2]!, x = pos[3 * i]!;
      if (Math.abs(x) < 0.01 && y < 1.5 && y > 1.45) { if (st[3 * i] === 1) beard = Math.min(beard, z); else if (st[3 * i] === 0) skinFront = Math.min(skinFront, z); }
    }
    expect(beard).toBeLessThan(skinFront);
  });
  it('cloth wet up to a line, as a scene says (wet.ts); a scene with no water compiles none of it', () => {
    const dry = buildPeople([who('man-d', 'rus-man', 0)], { year: 1812 })!, sd = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>' };
    (dry.mesh.material as THREE.Material).onBeforeCompile(sd as never, null as never);
    expect(sd.fragmentShader).not.toContain('vWetLine');
    dry.dispose();
    const p = buildPeople([who('man-b', 'rus-man', 0), who('man-c', 'rus-man', 1)], { year: 1812, wet: true })!;
    p.wet(1, 1.1);
    const sh = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>' };
    (p.mesh.material as THREE.Material).onBeforeCompile(sh as never, null as never);
    const w = sh.uniforms.uWet!.value as THREE.Vector4[];
    expect([w[0]!.x, w[0]!.y]).toEqual([0, 1.1]);
    expect(sh.vertexShader).toContain('vWetLine = wetLineOf(aFig)');
    expect(sh.vertexShader).toContain('deform(wetCling(position, aFig, aStuff.x)');
    expect(sh.fragmentShader).toContain('vWetLine > 0.');
    p.dispose();
  });
});
