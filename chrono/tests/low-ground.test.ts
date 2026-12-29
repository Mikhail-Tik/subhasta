/* The grass at the feet on every device (BOARD L-121). A phone, a tablet and a school's touch panel take the lowest tier, and had no grass at all; on the better ones the blades stood as
   dark spikes on a light field, and the oats stood on the strips left to grass. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { LAND_GLSL } from '../src/field3d/cover';
import { TERRAIN_FS } from '../src/field3d/ground';
import { Resolution } from '../src/field3d/shared/quality';
import { cellsSeen, Grass, grassVertexShader } from '../src/field3d/trees';

const view = readFileSync(join(__dirname, '../src/field3d/view.ts'), 'utf8'), at = view.indexOf('const t = { high: { near: 1600'), tiers = view.slice(at, view.indexOf('this.grass?.setShare', at));
const share = (name: string): number => Number(new RegExp(`${name}: \\{[^}]*grass: ([\\d.]+)`).exec(tiers)?.[1]), cpu = Number(/if \(cpu\)[^;]*grass: ([\d.]+)/.exec(tiers)?.[1]);
const make = (): Grass => new Grass({}, new THREE.Texture(), new THREE.Vector4(), { uCity: { value: null }, uCityRect: { value: new THREE.Vector4() }, uCityOn: { value: 0 }, uCover: { value: null } });
const lens = (yaw: number, tilt: number, fov = 45, aspect = 16 / 9, at = new THREE.Vector3(1286.3, 201.7, -1266.8)): THREE.PerspectiveCamera => { const c = new THREE.PerspectiveCamera(fov, aspect, 0.3, 60000); c.rotation.set(tilt, yaw, 0, 'YXZ'); c.position.copy(at); c.updateMatrixWorld(true); return c; };
const drawn = (g: Grass): number => { const q = g.mesh.geometry as THREE.InstancedBufferGeometry; return (q.instanceCount * q.getIndex()!.count) / 3; };

describe('the grass by the tiers of quality', () => {
  it('a touch screen takes the lowest tier by itself, and it has its grass; so has the machine without a video card', () => {
    expect(new Resolution('auto', false, true).tier).toBe('low');
    for (const k of [share('high'), share('mid'), share('low'), cpu]) expect(k).toBeGreaterThan(0);
    expect(share('high')).toBeGreaterThan(share('mid')); expect(share('mid')).toBeGreaterThan(share('low')); expect(share('low')).toBeGreaterThan(cpu);
  });
  it('and as many blades as the tier can bear', () => {
    const g = make();
    for (const [k, least, most, part] of [[share('high'), 150_000, 280_000, 0.42], [share('mid'), 80_000, 170_000, 0.45], [share('low'), 30_000, 62_000, 0.6], [cpu, 10_000, 20_000, 0.85]] as const) {
      g.setShare(k); const u = g.uniforms, n = u.uN!.value as number, few = u.uFineN!.value as number;
      /* whichever way he looks along the ground, only a part of what lies round him is reckoned; the smaller the square, the more its margins weigh */
      for (let yaw = 0; yaw < 6.3; yaw += 0.35) { g.sees(lens(yaw, -0.12)); expect(drawn(g)).toBeGreaterThan(least); expect(drawn(g)).toBeLessThan(most); expect((g.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount).toBeLessThan((n * n + few * few) * part); }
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
  it('stands wherever the picture reaches, by any lens and tilt: no cell of the ground in sight is left out', () => {
    const box = new THREE.Vector4(), q = new THREE.Vector3(); let seen = 0, whole = 0;
    for (let n = 0; n < 160; n++) {
      const h = (k: number): number => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, reach = 4 + h(1) * 29, sp = h(2) < 0.5 ? 0.36 : 0.18, eye = 0.5 + h(3) * 12;
      const c = lens(h(4) * 6.3, 0.4 - h(5) * 1.9, 24 + h(6) * 60, 0.5 + h(7) * 2, new THREE.Vector3(h(8) * 3000 - 1500, eye, h(9) * 3000 - 1500)); cellsSeen(c, reach, sp, box);
      if (box.z * sp > 2 * reach && box.w * sp > 2 * reach) whole++;
      for (let i = 0; i < 300; i++) { const a = h(20 + i) * 6.3, d = Math.sqrt(h(400 + i)) * reach, x = c.position.x + Math.cos(a) * d, z = c.position.z + Math.sin(a) * d;
        if (![0, 0.4, 0.9, 1.4].some((y) => { q.set(x, y, z).project(c); return Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1 && q.z < 1 && q.z > -1; })) continue;
        seen++; const ci = Math.floor(x / sp) - box.x, cj = Math.floor(z / sp) - box.y; expect(ci >= 0 && ci < box.z && cj >= 0 && cj < box.w, `${n} ${i}`).toBe(true); }
    }
    expect(seen).toBeGreaterThan(5000); expect(whole).toBeGreaterThan(3); expect(whole).toBeLessThan(80);
  });
  it('is not reckoned when out of the picture, and none in the picture is lost', () => {
    const vs = grassVertexShader(), margin = Number(/vec2\(foot\.w\) \+ ([\d.]+) \*/.exec(vs)![1]);
    /* the tallest: the oats at their full growth */
    const oats = Number(/h = stands \? ([\d.]+)/.exec(vs)![1]); expect(oats * 1.3 * (0.48 + 1.03)).toBeLessThan(margin); expect(vs).toContain('soft = stiff < 0.45 && h < 0.6');
    expect(vs.indexOf('vec2(foot.w)')).toBeLessThan(vs.indexOf('landUse(xz,'));
  });
});
