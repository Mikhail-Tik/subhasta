/* The Senate square in December (BOARD L-44): the river under the ice is still, the trees have dropped their leaves, and the winter is put on only
   where the scene asks for it — and taken off again. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { winterSquare } from '../src/field3d/capitals/winter';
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
});
