/* BOARD L-35: the horse of the 1:1 scenes (field3d/room/horse.ts) — of a horse's size, one closed form, light enough for a team of ten. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { horseGeometry, horseMaterial, PART } from '../src/field3d/room/horse';

const g = horseGeometry(), at = g.getAttribute('position'), normal = g.getAttribute('normal'), part = g.getAttribute('aHorse');
const points = (want: (p: THREE.Vector3, part: number) => boolean): THREE.Vector3[] =>
  Array.from({ length: at.count }, (_, i) => i).filter((i) => want(new THREE.Vector3().fromBufferAttribute(at, i), part.getX(i))).map((i) => new THREE.Vector3().fromBufferAttribute(at, i));
const top = (list: THREE.Vector3[]): number => Math.max(...list.map((p) => p.y));

describe('the horse', () => {
  it('is 1.55 m at the withers, stands on the ground and is as long as it is tall', () => {
    expect(top(points((p, k) => k === PART.coat && p.z > -0.5 && p.z < -0.3))).toBeCloseTo(1.53, 1);
    expect(Math.min(...points(() => true).map((p) => p.y))).toBeCloseTo(0, 2);
    const trunk = points((p, k) => k === PART.coat && p.y > 0.95 && p.y < 1.3).map((p) => p.z), long = Math.max(...trunk) - Math.min(...trunk);
    expect(long).toBeGreaterThan(1.4); expect(long).toBeLessThan(1.8);
  });
  it('is the same on both sides, but for the fall of the mane and the locks of the tail', () => {
    const key = (x: number, y: number, z: number): string => [Math.abs(x), y, z].map((v) => v.toFixed(3)).join(' '), left = new Set<string>(), right = new Set<string>();
    for (const p of points((p, k) => k === PART.coat && Math.abs(p.x) > 0.002)) (p.x < 0 ? left : right).add(key(p.x, p.y, p.z));
    expect([...left].filter((q) => !right.has(q)).length).toBeLessThan(left.size * 0.02);
  });
  it('has its skin turned outwards: a normal agrees with the faces about it', () => {
    const idx = g.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(); let wrong = 0, all = 0;
    for (let i = 0; i < idx.count; i += 3) {
      const [i0, i1, i2] = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)]; if (part.getX(i0) !== PART.coat) continue;
      a.fromBufferAttribute(at, i0);
      /* the root of the thigh is buried in the croup, the end of the neck in the head: nobody sees those */
      if ((a.z > 0.35 && a.y > 0.88) || (a.z < -0.96 && a.y > 1.6)) continue;
      b.fromBufferAttribute(at, i1).sub(a); c.fromBufferAttribute(at, i2).sub(a); b.cross(c); if (b.length() < 1e-7) continue;
      all++; if (b.normalize().dot(n.fromBufferAttribute(normal, i0)) < -0.2) wrong++;
    }
    expect(all).toBeGreaterThan(2500); expect(wrong / all).toBeLessThan(0.003);
  });
  it('fits its harness: under the bow of the droshky and between the shafts', () => {
    /* inShafts sets the horse 2.05 m before the droshky: its bow is then at z = −0.73, 0.39 m to a side and 1.75 m high */
    const under = points((p) => Math.abs(p.z + 0.73) < 0.035);
    expect(top(under)).toBeLessThan(1.73); expect(Math.max(...under.map((p) => Math.abs(p.x)))).toBeLessThan(0.36);
  });
  it('is light, and one geometry is copied for each scene', () => {
    expect(g.index!.count / 3).toBeLessThanOrEqual(6000);
    const two = horseGeometry(); expect(two).not.toBe(g); expect(two.getAttribute('position').count).toBe(at.count); two.dispose(); expect(horseGeometry().getAttribute('position').count).toBe(at.count);
  });
  it('moves by the clock alone', () => {
    const uT = { value: 0 }, m = horseMaterial(uT), std = THREE.ShaderLib.standard, shader = { uniforms: {} as Record<string, unknown>, vertexShader: std.vertexShader, fragmentShader: std.fragmentShader };
    m.onBeforeCompile(shader as never, undefined as never);
    expect(shader.uniforms.uT).toBe(uT); expect(shader.vertexShader).toContain('attribute vec3 aHorse'); expect(shader.vertexShader).not.toContain('#include <begin_vertex>\n#include <begin_vertex>'); expect(shader.fragmentShader).toContain('hNoise');
    m.dispose();
  });
});
