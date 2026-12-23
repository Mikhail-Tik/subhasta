/* The Senate square in December (BOARD L-44): the river under the ice is still, the trees have dropped their leaves, and the winter is put on only
   where the scene asks for it — and taken off again. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { frost, winterSquare } from '../src/field3d/capitals/winter';
import { Workshop } from '../src/field3d/capitals/workshop';
import { buildWater } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { groundOf } from './relief';

const winterPart = (shader: string): string[] => {
  const out: string[] = [];
  for (let i = shader.indexOf('#ifdef WINTER_SQUARE'); i >= 0; i = shader.indexOf('#ifdef WINTER_SQUARE', i + 1)) {
    const end = Math.min(...['#else', '#endif'].map((k) => shader.indexOf(k, i)).filter((k) => k > 0));
    out.push(shader.slice(i, end));
  }
  return out;
};

describe('the winter of the Senate square', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const water = buildWater(g, { uTime: { value: 0 } }, 1)!, shader = (water.material as THREE.ShaderMaterial).fragmentShader;
  it('draws the river as ice that no clock of the water moves', () => {
    const [ice] = winterPart(shader);
    expect(ice).toBeTruthy();
    expect(ice).not.toContain('uTime');
    expect(ice).not.toContain('riverNormal');
    /* both seasons end in the same colour and the same bank */
    expect(shader.match(/#ifdef WINTER_SQUARE/g)!.length).toBe(shader.match(/#endif/g)!.length);
    expect(ice).toContain('vec3 col =');
    expect(ice).toContain('float a = smoothstep(0.3, 0.55, vS);');
  });
  it('puts the winter on the scene that asks for it and takes it off again', () => {
    const scene = new THREE.Scene();
    scene.add(water);
    const square = winterSquare(g, scene);
    const mat = water.material as THREE.ShaderMaterial;
    expect(mat.fragmentShader.startsWith('#define WINTER_SQUARE\n')).toBe(true);
    square.dispose();
    expect(mat.fragmentShader).toBe(shader);
  });
  it('a town whose clock runs from winter into summer puts the winter on and off: nothing is added, and the summer comes back as it was (L-39)', () => {
    const scene = new THREE.Scene(), kit = new Workshop(g); scene.add(water);
    kit.box(0x485650, 0, 10, 0, 40, .5, 16, 0, 'plaster'); kit.addTo(scene, false);
    const built = new Workshop(g); built.box(0xcbd6d9, 0, 10, 0, 40, .5, 16, 0, 'plaster'); built.addTo(scene, true);
    const all = (): THREE.Object3D[] => { const l: THREE.Object3D[] = []; scene.traverse((o) => { l.push(o); }); return l; };
    const mats = all().flatMap((o) => ((o as THREE.Mesh).material instanceof THREE.ShaderMaterial ? [(o as THREE.Mesh).material as THREE.ShaderMaterial] : []));
    const state = (): unknown[] => mats.map((m) => [m.fragmentShader, m.uniforms.winter?.value, m.uniforms.fallen?.value]);
    const summer = state(), n = all().length;
    for (let turn = 0; turn < 2; turn++) {
      const thaw = frost(scene);
      expect(all()).toHaveLength(n); expect((water.material as THREE.ShaderMaterial).fragmentShader.startsWith('#define WINTER_SQUARE\n')).toBe(true);
      const kits = mats.filter((m) => m.uniforms.fallen).map((m) => [m.uniforms.winter!.value, m.uniforms.fallen!.value]);
      expect(kits).toContainEqual([1, 1]); expect(kits).toContainEqual([1, 0]);      // what was built in its winter keeps its own look
      thaw(); expect(state()).toEqual(summer);
    }
  });
});
