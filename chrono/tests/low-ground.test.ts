/* The grass at the feet on every device (BOARD L-121). A phone, a tablet and a school's touch panel take the lowest tier, and had no grass at all; on the better ones the blades stood as
   dark spikes on a light field, and the oats stood on the strips left to grass. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { LAND_GLSL } from '../src/field3d/cover';
import { TERRAIN_FS } from '../src/field3d/ground';
import { Resolution } from '../src/field3d/shared/quality';
import { Grass, grassVertexShader } from '../src/field3d/trees';

const view = readFileSync(join(__dirname, '../src/field3d/view.ts'), 'utf8'), at = view.indexOf('const t = { high: { near: 1600'), tiers = view.slice(at, view.indexOf('this.grass?.setShare', at));
const share = (name: string): number => Number(new RegExp(`${name}: \\{[^}]*grass: ([\\d.]+)`).exec(tiers)?.[1]), cpu = Number(/if \(cpu\)[^;]*grass: ([\d.]+)/.exec(tiers)?.[1]);
const make = (): Grass => new Grass({}, new THREE.Texture(), new THREE.Vector4(), { uCity: { value: null }, uCityRect: { value: new THREE.Vector4() }, uCityOn: { value: 0 }, uCover: { value: null } });
const drawn = (g: Grass): number => { const q = g.mesh.geometry as THREE.InstancedBufferGeometry; return (q.instanceCount * q.getIndex()!.count) / 3; };

describe('the grass by the tiers of quality', () => {
  it('a touch screen takes the lowest tier by itself, and it has its grass; so has the machine without a video card', () => {
    expect(new Resolution('auto', false, true).tier).toBe('low');
    for (const k of [share('high'), share('mid'), share('low'), cpu]) expect(k).toBeGreaterThan(0);
    expect(share('high')).toBeGreaterThan(share('mid')); expect(share('mid')).toBeGreaterThan(share('low')); expect(share('low')).toBeGreaterThan(cpu);
  });
  it('and as many blades as the tier can bear', () => {
    const g = make();
    for (const [k, least, most] of [[share('high'), 300_000, 700_000], [share('mid'), 150_000, 400_000], [share('low'), 40_000, 120_000], [cpu, 10_000, 45_000]] as const) {
      g.setShare(k); const u = g.uniforms, n = u.uN!.value as number, few = u.uFineN!.value as number;
      expect((g.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount).toBe(n * n + few * few); expect(drawn(g)).toBeGreaterThan(least); expect(drawn(g)).toBeLessThan(most);
      /* the fine lattice lies inside the wide one */
      expect(few * 0.5).toBeLessThan(n);
    }
    g.setShare(0); g.update(new THREE.Vector3(), 2); expect(g.mesh.visible).toBe(false); g.dispose();
  });
});
describe('a blade', () => {
  it('is bent, not broad: at its bend it is as narrow as at its foot', () => {
    const g = make(), p = g.mesh.geometry.getAttribute('position'), ys = new Map<number, number[]>(); for (let i = 0; i < 5; i++) ys.set(p.getY(i), [...(ys.get(p.getY(i)) ?? []), p.getX(i)]);
    expect([...ys.values()].map((x) => x.length).sort()).toEqual([1, 2, 2]); for (const x of ys.values()) expect(Math.max(...x) - Math.min(...x)).toBeLessThanOrEqual(2); g.dispose();
  });
  it('has the light of the ground it stands on: a little less at the root, more at the tip', () => {
    const fs = (make().mesh.material as THREE.ShaderMaterial).fragmentShader, q = /mix\(uGround, uSky, ([\d.]+)\) \* \(([\d.]+) \+ ([\d.]+) \* vT\) \+ uSunColour \* \(([\d.]+) \+ ([\d.]+) \* vT\)/.exec(fs)!.slice(1).map(Number) as [number, number, number, number, number];
    const land = /col = base \* \(amb \* \(([\d.]+) - [\d.]+ \* under\) \+ uSunColour \* \(rel \* ([\d.]+)/.exec(TERRAIN_FS)!.slice(1).map(Number) as [number, number];
    const root = [q[0] * q[1], q[3]], tip = [q[0] * (q[1] + q[2]), q[3] + q[4]];
    for (const i of [0, 1]) { expect(root[i]! / land[i]!).toBeGreaterThan(0.65); expect(root[i]! / land[i]!).toBeLessThan(1); expect(tip[i]! / land[i]!).toBeGreaterThan(0.9); }
  });
  it('on a strip left to grass is short grass in the colour of its paint, not oats', () => {
    const vs = grassVertexShader(), grazed = /else if \(st\.use > 2\.5\) \{ h = ([\d.]+); c = (mix\(vec3\([^)]*\), vec3\([^)]*\), st\.hs\));/.exec(vs)!;
    expect(Number(grazed[1])).toBeLessThan(0.2); expect(LAND_GLSL).toContain(grazed[2]!.replace('st.hs', 'hs')); expect(vs.indexOf(grazed[0])).toBeLessThan(vs.indexOf('bool stands'));
  });
  it('is not reckoned when out of the picture, and none in the picture is lost', () => {
    const vs = grassVertexShader(), margin = Number(/vec2\(foot\.w\) \+ ([\d.]+) \*/.exec(vs)![1]);
    /* the tallest: the oats at their full growth */
    const oats = Number(/h = stands \? ([\d.]+)/.exec(vs)![1]); expect(oats * 1.3 * (0.48 + 1.03)).toBeLessThan(margin); expect(vs).toContain('soft = stiff < 0.45 && h < 0.6');
    expect(vs.indexOf('vec2(foot.w)')).toBeLessThan(vs.indexOf('landUse(xz,'));
  });
});
