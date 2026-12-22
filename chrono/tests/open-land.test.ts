/* tests/open-land.test.ts — a town's commons, yards and squares (BOARD L-17): the paint of the ground and the grass on it read one plan. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Ground, TERRAIN_FS } from '../src/field3d/ground';
import { OPEN_LAND_GLSL, OPEN_TONE_GLSL } from '../src/field3d/materials';
import { Grass } from '../src/field3d/trees';

const count = (s: string, part: string): number => s.split(part).length - 1;
const town = () => ({ uCity: { value: null as THREE.Texture | null }, uCityRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uCityOn: { value: 0 }, uCover: { value: new THREE.Texture() } });

describe('the open land of a town', () => {
  it('keeps the lines of the ground’s shader the capitals hang their roads on, once each', () => {
    for (const file of ['smolensk', 'streets']) {
      const src = readFileSync(join(__dirname, `../src/field3d/capitals/${file}.ts`), 'utf8');
      const hooks = [...src.matchAll(/\.replace\('([^']+)'/g)].map((m) => m[1]!);
      expect(hooks.length, file).toBeGreaterThan(0);
      for (const h of hooks) expect(count(TERRAIN_FS, h), `${file}: ${h}`).toBe(1);
    }
  });

  it('gives the grass the ground’s own plan: what loads there later is here too', () => {
    const t = town(), g = new Grass({}, new THREE.Texture(), new THREE.Vector4(), t);
    const plan = new THREE.Texture();
    t.uCity.value = plan; t.uCityOn.value = 1; t.uCityRect.value.set(-5, -6, 7, 8);
    const u = (g.mesh.material as THREE.ShaderMaterial).uniforms;
    expect(u.uCity!.value).toBe(plan);
    expect(u.uCityOn!.value).toBe(1);
    expect((u.uCityRect!.value as THREE.Vector4).toArray()).toEqual([-5, -6, 7, 8]);
    expect(u.uCover!.value).toBe(t.uCover.value);
    g.dispose();
  });

  it('paints the sward and its paths by one text for the ground and for the blades', () => {
    const vs = (new Grass({}, new THREE.Texture(), new THREE.Vector4(), town()).mesh.material as THREE.ShaderMaterial).vertexShader;
    expect(count(vs, OPEN_TONE_GLSL)).toBe(1);
    expect(count(TERRAIN_FS, OPEN_TONE_GLSL)).toBe(1);
    for (const name of ['uCity', 'uCityRect', 'uCityOn', 'uCover', 'uLane']) expect(vs, name).toMatch(new RegExp(`uniform \\w+ ${name};`));
  });

  it('keeps a trace of the river a town draws itself, below what the ground’s paint shows', () => {
    const m = { grid: { cols: 3, rows: 3, north: 55, west: 32, stepLat: .001, stepLng: .001 }, origin: { lat: 54.999, lng: 32.001 }, heights: { base: 100, unit: .01 } };
    const g = new Ground(m as never, new ArrayBuffer(18), new Uint8Array([0, 0, 0, 4, 4, 4, 0, 0, 0]).buffer);
    g.plainWater(); g.plainWater();
    const water = [...(g.coverTex.image.data as Uint8Array)].filter((_, k) => k % 2 === 1).map((v) => v / 255);
    for (const [k, v] of water.entries()) if (k >= 3 && k < 6) { expect(v).toBeGreaterThan(.02); expect(v).toBeLessThan(.05); } else expect(v).toBe(0);
    expect(TERRAIN_FS).toContain('mk.g > 0.05');
    g.dispose();
  });

  it('melts every small thing into its average before it is smaller than a pixel', () => {
    const body = OPEN_LAND_GLSL.slice(OPEN_LAND_GLSL.indexOf('vec3 openLand'));
    /* the tussocks, the paths and the ruts each ask how broad a pixel is */
    expect(body).toMatch(/kt = seen\(/);
    expect(body).toMatch(/openPath\(p\), \.9\) \* seen\(/);
    expect(body).toMatch(/rut \* seen\(/);
  });
});
