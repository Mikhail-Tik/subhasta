/* Moscow burning on the horizon of the Petrovsky palace (field3d/room/skyfire.ts, board task L-7): the fires leave the still skyline
   and stand where it had them; the smoke and the flames are two draws that run on the scene's own second. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { petrovsky1812 } from '../src/data/eras/timemachine/petrovsky-1812';
import { buildFeatures } from '../src/field3d/room/baroque';
import { buildFabric } from '../src/field3d/room/fabric';
import { buildSkyfire, takeFires, type Stand } from '../src/field3d/room/skyfire';

const features = petrovsky1812.fabric.features!;
const items = features.flatMap((f) => (f.kind === 'skyline' ? f.items : []));
const fires = items.filter((it) => it.type === 'blaze');
const { features: left, stands } = takeFires(features);

describe('the fire of Moscow on the horizon', () => {
  it('takes every fire out of the still skyline and nothing else', () => {
    expect(fires.length).toBeGreaterThan(20);
    expect(stands.length).toBe(fires.length);
    const rest = left!.flatMap((f) => (f.kind === 'skyline' ? f.items : []));
    expect(rest).toEqual(items.filter((it) => it.type !== 'blaze'));
  });
  it('gives back the same list to a scene without a fire', () => {
    expect(takeFires(left).features).toBe(left);
    expect(takeFires(undefined).stands).toEqual([]);
    expect(buildSkyfire([], { uTime: { value: 0 }, uHaze: { value: 0 }, uSkyTop: { value: 0 } })).toBeNull();
  });
  it('stands each fire where the skyline had it: its bearing, its nearness, its size', () => {
    for (const s of [stands[0]!, stands[stands.length >> 1]!, stands.at(-1)!] as Stand[]) {
      const own = features.map((f) => (f.kind === 'skyline' ? { ...f, items: [s.fire] } : f)).filter((f) => f.kind === 'skyline');
      const g = buildFeatures(own).skyline!, p = g.getAttribute('position'), foot = new THREE.Vector3(), v = new THREE.Vector3();
      let n = 0, low = Infinity;
      for (let i = 0; i < p.count; i++) low = Math.min(low, p.getY(i));
      for (let i = 0; i < p.count; i++) if (p.getY(i) < low + 1e-3) { foot.add(v.fromBufferAttribute(p, i)); n++; }
      foot.divideScalar(n);
      expect(Math.hypot(foot.x - s.x, foot.z - s.z)).toBeLessThan(0.5 * s.fire.size * s.scale);
      expect(low).toBeCloseTo(s.y - 2 * s.scale, 2);
    }
  });
  it('draws the farthest plume first', () => {
    const d = stands.map((s) => Math.hypot(s.x, s.z));
    expect(d).toEqual([...d].sort((a, b) => b - a));
  });
  it('is two draws on the fabric’s own clock', () => {
    const fabric = buildFabric(petrovsky1812.fabric, false), seen: THREE.Mesh[] = [];
    fabric.group.traverse((o) => { if (/пожара/.test(o.name)) seen.push(o as THREE.Mesh); });
    expect(seen.map((m) => m.name)).toEqual(['Дым пожара', 'Пламя пожара']);
    expect(fabric.animated).toBe(true);
    fabric.update(new THREE.Vector3(), 42.5, new THREE.Color(0x336699));
    for (const m of seen) {
      const u = (m.material as THREE.ShaderMaterial).uniforms;
      expect(u.uTime!.value).toBe(42.5);
      expect((u.uHaze!.value as THREE.Color).getHex()).toBe(0x336699);
      expect((m.geometry as THREE.InstancedBufferGeometry).instanceCount % stands.length).toBe(0);
    }
    fabric.dispose();
  });
});
