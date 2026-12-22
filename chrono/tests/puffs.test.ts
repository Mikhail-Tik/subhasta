/* L-2: one smoke and one flame for every fire of the globe — the volleys, the town on fire, the skyline, the chimneys, the bivouacs —
   each a function of its engine's clock, and the fire lights what is about it. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Blaze } from '../src/field3d/blaze';
import type { Ground } from '../src/field3d/ground';
import { burn } from '../src/field3d/room/atmosphere';
import { buildOpenFires, buildSmoke, houseLight, housesAfire } from '../src/field3d/room/smoke';
import { buildSkyfire, glare, type Stand } from '../src/field3d/room/skyfire';
import type { OutdoorLight } from '../src/field3d/room/nature';
import { billow, PUFF_GLSL, puffTile, TILE } from '../src/field3d/shared/puffs';
import type { Scatter } from '../src/types/sandbox';

const source = (path: string): string => readFileSync(`src/field3d/${path}`, 'utf8');
const light = (day: number): OutdoorLight => ({ day, sunK: day, sun: new THREE.Vector3(0.3, day - 0.4, 0.2).normalize(), top: new THREE.Color(0x4f7fb8), horizon: new THREE.Color(0xc9d2d8) }) as OutdoorLight;
const stand = (bearing: number, distance: number, size: number, seed = 1): Stand => ({ fire: { type: 'blaze', bearing, distance, size, height: size * 2, wind: 90, lean: 20, seed }, x: Math.sin(bearing * Math.PI / 180) * 300, y: 0, z: -Math.cos(bearing * Math.PI / 180) * 300, scale: 0.1, haze: 0.5 });
const uniformsOf = (o: THREE.Object3D): Record<string, THREE.IUniform> => ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms;

describe('the billows', () => {
  it('tile without a seam and stay within 0..1', () => {
    for (let k = 0; k < 40; k++) {
      const v = k / 40;
      expect(billow(0, v)).toBeCloseTo(billow(1, v), 9); expect(billow(v, 0)).toBeCloseTo(billow(v, 1), 9);
      expect(billow(v, 0.37)).toBeGreaterThanOrEqual(0); expect(billow(v, 0.37)).toBeLessThanOrEqual(1);
    }
  });
  it('are baked once, the same for all, over the whole range', () => {
    const t = puffTile(), d = t.image.data as Uint8Array;
    expect(puffTile()).toBe(t); expect(d.length).toBe(TILE * TILE * 4);
    let lo = 255, hi = 0;
    for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i]!); hi = Math.max(hi, d[i]!); }
    expect(lo).toBe(0); expect(hi).toBe(255);
  });
});

describe('one smoke, one flame', () => {
  it('every smoke of the fields and the scenes is drawn by the shared puffs, with no noise of its own', () => {
    for (const f of ['smoke.ts', 'blaze.ts', 'life.ts', 'room/skyfire.ts', 'room/smoke.ts']) {
      const text = source(f);
      expect(text, f).toMatch(/puffBody\(/); expect(text, f).toMatch(/puffLight\(/);
      expect(text, f).toMatch(/puffTile\(\)\.dispose\(\)/);
    }
    for (const f of ['blaze.ts', 'room/skyfire.ts', 'room/smoke.ts']) expect(source(f), f).toMatch(/flameTongue\(/);
  });
  it('asks no clock and no chance', () => {
    for (const f of ['shared/puffs.ts', 'smoke.ts', 'blaze.ts', 'room/skyfire.ts', 'room/smoke.ts']) expect(source(f), f).not.toMatch(/Date\.now|performance\.now|Math\.random/);
    expect(PUFF_GLSL).not.toMatch(/uTime|uT\b/);
  });
});

describe('a town on fire', () => {
  const ground = { heightAt: () => 12 } as unknown as Ground;
  const seat = { x: 100, z: -50, r: 80, from: 600, to: 900, strength: 0.8, drift: [0, 6] as [number, number] };
  it('is one draw of cards on the ground of its seats, the same whenever it is built', () => {
    const a = new Blaze(ground, [seat, seat]), b = new Blaze(ground, [seat, seat]);
    const ga = a.mesh.geometry as THREE.InstancedBufferGeometry, place = ga.getAttribute('aPlace');
    expect(ga.instanceCount).toBe(60);
    expect([...place.array]).toEqual([...b.mesh.geometry.getAttribute('aPlace').array]);
    for (let i = 0; i < place.count; i++) { expect(Math.hypot(place.getX(i) - seat.x, place.getZ(i) - seat.z)).toBeLessThanOrEqual(seat.r + 1e-3); expect(place.getY(i)).toBe(12); }
    a.dispose(); b.dispose();
  });
  it('takes the light of the field from the powder smoke beside it, and its hour from the clock given', () => {
    const a = new Blaze(ground, [seat]), scene = new THREE.Scene(), sun = new THREE.Vector3(0.1, 0.7, 0.2);
    const powder = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { uSun: { value: sun }, uSunColour: { value: new THREE.Color(1, 0.5, 0.2) }, uSky: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogDensity: { value: 0.0004 } } }));
    powder.name = 'Пороховой дым'; scene.add(powder, a.mesh);
    a.mesh.onBeforeRender(null as never, scene, null as never, null as never, null as never, null as never);
    expect(uniformsOf(a.mesh).uSun!.value).toBe(sun); expect(uniformsOf(a.mesh).uFogDensity!.value).toBe(0.0004);
    a.update(36000, 800, -0.3, 12); expect(uniformsOf(a.mesh).uSec!.value).toBe(36000); expect(uniformsOf(a.mesh).uAnim!.value).toBe(12); expect(uniformsOf(a.mesh).uNight!.value).toBe(1);
    a.update(36000, 800, 0.6); expect(uniformsOf(a.mesh).uNight!.value).toBe(0);
    a.dispose();
  });
});

describe('fire lights what is about it', () => {
  const city = Array.from({ length: 18 }, (_, i) => stand(150 + i * 5, 6000, 230, i)), camp = Array.from({ length: 300 }, (_, i) => { const s = stand(100 + i / 2, 1500, 11, i); return { ...s, fire: { ...s.fire, height: 9 } }; });   // the low flames of bivouacs, drawn large
  it('a city reddens the night over its own side of the horizon; a camp only blushes', () => {
    const g = glare(city);
    expect(Math.atan2(g.x, -g.z) * 180 / Math.PI).toBeCloseTo(-167.5, 0) ;
    expect(g.k).toBeGreaterThan(0.85); expect(glare(camp).k).toBeLessThan(0.12); expect(glare([]).k).toBe(0);
  });
  it('a small town that burns close by lights the night too, and from its own side, whatever camps lie behind the viewer', () => {
    const g = glare([...Array.from({ length: 36 }, (_, i) => stand(350 + i * 2.4, 280 + i * 20, 10, i)), ...camp]);
    expect(g.k).toBeGreaterThan(0.5); expect(g.spread).toBeLessThan(1.1);
    expect(Math.atan2(g.x, -g.z) * 180 / Math.PI).toBeGreaterThan(0); expect(Math.atan2(g.x, -g.z) * 180 / Math.PI).toBeLessThan(60);
  });
  it('houses on fire in the street light a man from their side, a bivouac does not count for one', () => {
    const house = [[-12, -60], [-10, -61], [-13, -58], [-11, -59]].map(([x, z]) => ({ x: x!, z: z!, k: 1.6 })), camp1 = [{ x: 0, z: 0, k: 1 }, { x: 1, z: 1, k: 1 }, { x: 2, z: 0, k: 1 }];
    const h = housesAfire([...house, ...camp1]);
    expect(h).toHaveLength(1); expect(h[0]!.x).toBeCloseTo(-11.5); expect(housesAfire(camp1)).toEqual([]);
    const far = houseLight(h, -11.5, 200), near = houseLight(h, -11.5, -20);
    expect(near.z).toBeCloseTo(-1); expect(near.k).toBeGreaterThan(0.3); expect(near.k).toBeLessThanOrEqual(1.1); expect(far.k).toBeLessThan(0.02);
  });
  it('by night and not by day; and the sky is dark again when the scene is left', () => {
    const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 1), s = buildSkyfire(city, { uTime: { value: 3 }, uHaze: { value: new THREE.Color() }, uSkyTop: { value: new THREE.Color() } })!;
    scene.add(sun, sun.target, s.group);
    const smoke = s.group.getObjectByName('Дым пожара') as THREE.Mesh, glow = s.group.children.find((o) => (o as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight;
    const draw = (): void => smoke.onBeforeRender(null as never, scene, null as never, null as never, null as never, null as never);
    sun.position.set(10, 60, 0); draw(); expect(burn.value.w).toBe(0); expect(glow.intensity).toBe(0);
    sun.position.set(10, -40, 0); draw(); expect(burn.value.w).toBeGreaterThan(0.6); expect(glow.intensity).toBeGreaterThan(0.6);
    const at = burn.value.w; draw(); expect(burn.value.w).toBe(at);
    s.dispose(); expect(burn.value.w).toBe(0);
  });
  it('bivouac fires: living tongues, a pool of light and two lamps at the nearest', () => {
    const clutter = [{ kind: 'campfire', at: [[0, 0], [20, 0], [60, 0]], note: {} }, { kind: 'campfire', at: [[400, 0]], scale: 3.4, note: {} }, { kind: 'cart', at: [[5, 5]], note: {} }] as unknown as Scatter[];
    const f = buildOpenFires(clutter, null)!, lamps = f.group.children.filter((o) => (o as THREE.PointLight).isPointLight) as THREE.PointLight[];
    const flames = f.group.getObjectByName('Пламя костров') as THREE.Mesh, camera = new THREE.PerspectiveCamera();
    const see = (x: number): void => { camera.position.set(x, 1.6, 4); camera.updateMatrixWorld(); flames.onBeforeRender(null as never, null as never, camera, null as never, null as never, null as never); };
    expect(f.draws).toBe(2); expect(lamps).toHaveLength(2);
    f.update(5); f.light(light(0)); see(0);
    expect(lamps[0]!.position.x).toBeCloseTo(0, 0); expect(lamps[1]!.position.x).toBeCloseTo(20, 0); expect(lamps[0]!.intensity).toBeGreaterThan(3);
    see(60); expect(lamps[0]!.position.x).toBeCloseTo(60, 0);
    f.light(light(1)); see(0); expect(lamps[0]!.intensity).toBe(0); expect(f.group.getObjectByName('Свет костров')!.visible).toBe(false);
    f.dispose(); expect(buildOpenFires([clutter[2]!], null)).toBeNull();
  });
  it('the smoke of a hearth stands at its mouth and leans down the wind of the scene', () => {
    const s = buildSmoke([[1, 8, 2]], [0, 1], 10)!, m = (s.points.geometry as THREE.InstancedBufferGeometry).getAttribute('aMouth');
    for (let i = 0; i < 10; i++) expect([m.getX(i), m.getY(i), m.getZ(i)]).toEqual([1, 8, 2]);
    expect((uniformsOf(s.points).uWind!.value as THREE.Vector2).toArray()).toEqual([0, 1]);
    s.dispose(); expect(buildSmoke([])).toBeNull();
  });
});
