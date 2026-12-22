/* L-12: what is seen through a window — the kind of country the scene names, in the season of its own date and latitude. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildFabric } from '../src/field3d/room/fabric';
import { seasonOf } from '../src/field3d/room/nature';
import { VIEW_GLSL, VIEW_KIND, viewSeason } from '../src/field3d/room/windowview';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { Fabric } from '../src/types/sandbox';

const pane = { parts: [{ kind: 'box', at: [0, 1.5, 0], size: [1, 1, 0.05], material: 'glass', glow: 1 }] } as unknown as Fabric;
/** the glass of a fabric with the uniforms and the shader it is drawn with */
function glass(view: keyof typeof VIEW_KIND, season = { autumn: 0, bare: false, snow: false, open: false }) {
  const f = buildFabric(pane, false, view, season), mesh = f.group.children.find((o) => o.name === 'glass') as THREE.Mesh;
  const shader = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: THREE.ShaderChunk.meshphysical_vert, fragmentShader: THREE.ShaderChunk.meshphysical_frag };
  (mesh.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never, null as never);
  return { f, shader };
}

describe('the view through a window', () => {
  it('every scene names a country the window knows, and its season is read from its date', async () => {
    const all = await Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
    for (const s of all) expect(VIEW_KIND[s.view ?? 'city'], s.id).toBeTypeOf('number');
    const of = (id: string) => { const s = all.find((x) => x.id.startsWith(id))!; return seasonOf(s.date, s.lat); };
    expect(of('lomonosov').season).toBe('bare'); expect(of('mendeleev').season).toBe('bare');
    expect(of('yasnaya').season).toBe('autumn'); expect(of('dostoevsky').season).toBe('leaf');
    expect(of('pushkin').season).toBe('bare'); expect(of('petrograd').season).toBe('bare'); expect(of('tarutino').season).toBe('autumn');
    expect(readFileSync('src/field3d/room/index.ts', 'utf8')).toMatch(/seasonOf\(data\.date, data\.lat\)/);
  });
  it('the pane is given the season, the sun, both horizons and the scene’s clock', () => {
    const { f, shader } = glass('garden', { autumn: 0.8, bare: false, snow: false, open: true }), u = shader.uniforms;
    expect((u.uSeason!.value as THREE.Vector3).toArray()).toEqual([0.8, 0, 0]); expect(u.uViewKind!.value).toBe(VIEW_KIND.garden); expect(u.uClear!.value).toBe(1);
    const sun = new THREE.Vector3(0.6, 0.5, 0.2), anti = new THREE.Color(0.1, 0.2, 0.3);
    f.setView(new THREE.Color(0, 0, 1), new THREE.Color(1, 0.5, 0), true, sun, anti); f.update(new THREE.Vector3(), 42, new THREE.Color());
    expect((u.uViewSun!.value as THREE.Vector3).toArray()).toEqual(sun.toArray()); expect((u.uSkyAnti!.value as THREE.Color).toArray()).toEqual(anti.toArray());
    expect(u.uInside!.value).toBe(1); expect(u.uViewTime!.value).toBe(42);
    f.dispose();
  });
  it('snow and bare boughs are one thing, a window onto painted country another: it is whole from inside, clear where the scene has its own', () => {
    expect(viewSeason({ autumn: 0, bare: true, snow: true }).toArray()).toEqual([0, 1, 1]);
    const { f, shader } = glass('river');
    expect(shader.fragmentShader).toContain('vec3 viewOf(vec3 ray)'); expect(shader.fragmentShader).toContain('mix(1., .06, uClear)');
    expect(shader.fragmentShader).toContain('reflect(way'); expect(shader.uniforms.uClear!.value).toBe(0);
    f.dispose();
  });
  it('the rows of trees and houses close on themselves round the scene: no tree cut in half at the seam', () => {
    expect(VIEW_GLSL.match(/viewCells\(cell, /g)).toHaveLength(2); expect(VIEW_GLSL.match(/mod\(c[^,]*, ring\.x\)/g)).toHaveLength(2);
    expect(VIEW_GLSL).not.toMatch(/floor\(at\.x \/ \d/);
  });
  it('uses no word the shading language keeps for itself, and no clock of its own', () => {
    const words = new Set(VIEW_GLSL.replace(/\/\*[\s\S]*?\*\//g, '').match(/\b[a-z]+\b/g));
    for (const w of ['patch', 'sample', 'smooth', 'flat', 'input', 'output', 'half', 'fixed', 'filter', 'common', 'partition', 'active', 'noise', 'texture', 'resource', 'cast', 'using', 'external', 'inline', 'goto', 'template', 'this']) expect(words.has(w), w).toBe(false);
    expect(VIEW_GLSL).not.toMatch(/\buTime\b/);
  });
});
