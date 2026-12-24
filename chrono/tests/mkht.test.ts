/* S-2: the Art Theatre in the autumn of 1902 (scene mkht-1902, schema 2.20): the turning floor, the coloured lacquers, the board of
   levers that puts out the hall; and that the thing which turns the floor does not itself ride on it. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { mkht1902 as scene } from '../src/data/eras/timemachine/mkht-1902';
import { buildFabric } from '../src/field3d/room/fabric';
import { buildClutter } from '../src/field3d/room/streets';
import { ARCH, portalGeometry, curtainGeometry } from '../src/field3d/room/theatre';

const table = scene.turntable!, [cx, , cz] = table.at;
const stage = scene.spaces.find((s) => s.id === 'scena')!;
const R = 8;

describe('the turning floor', () => {
  it('is worked by a thing with two states that stands off it, and nothing loose rides on it', () => {
    const lever = scene.items.find((i) => i.id === table.item)!;
    expect(lever.action?.states).toBe(2);
    for (const i of scene.items.filter((k) => k.space === 'scena')) expect(Math.hypot(i.at[0] - cx, i.at[2] - cz), i.id).toBeGreaterThan(R + 0.2);
    for (const p of scene.people ?? []) if (p.space === 'scena') expect(Math.hypot(p.at[0] - cx, p.at[1] - cz)).toBeGreaterThan(R);
  });
  it('blocks the same ground on both halves, so a half-turn changes no way through', () => {
    const on = stage.blocks!.filter(([x0, x1, z0, z1]) => Math.hypot((x0 + x1) / 2 - cx, (z0 + z1) / 2 - cz) < R - 1);
    const key = (b: number[]) => b.map((v) => (Math.round(v * 100) / 100 + 0).toFixed(2)).join();
    const turned = on.map(([x0, x1, z0, z1]) => key([2 * cx - x1, 2 * cx - x0, 2 * cz - z1, 2 * cz - z0])).sort();
    expect(turned).toEqual(on.map((b) => key(b)).sort());
    expect(on.length).toBeGreaterThan(4);
  });
  it('carries nothing over its rim, and clears the portal and the walls', () => {
    const d = buildFabric({ parts: table.parts, measure: table.note, reconstructed: [] }, true);
    d.group.updateMatrixWorld(true);
    const v = new THREE.Vector3(); let far = 0;
    d.group.traverse((o) => { const m = o as THREE.Mesh, p = m.isMesh ? m.geometry.getAttribute('position') : null; for (let i = 0; p && i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); far = Math.max(far, Math.hypot(v.x, v.z)); } });
    expect(far).toBeLessThan(R + 0.1);
    expect(cz + far).toBeLessThan(-1.2);
    d.dispose();
  });
});

describe('the lights', () => {
  it('change with every dip of the lacquer', () => {
    const tones = stage.lamps!.tones!;
    expect(tones.list).toHaveLength(scene.items.find((i) => i.id === tones.item)!.action!.states);
    expect(new Set(tones.list.map((t) => t.color)).size).toBe(tones.list.length);
  });
  it('of the hall go out from the board under the stage', () => {
    const hall = scene.spaces.find((s) => s.id === scene.halt!.space)!, c = buildClutter(scene.clutter!, hall)!;
    const lit = Array.from(((c.group.getObjectByName('Улица: hall-lamp') as THREE.InstancedMesh).geometry.getAttribute('inHall') as THREE.BufferAttribute).array);
    expect(lit.filter((v) => v === 1).length).toBeGreaterThan(30);
    expect(lit.some((v) => v === 0)).toBe(true);
    c.dispose();
  });
});

describe('the portal', () => {
  it('leaves the stage open between the gathered halves of the curtain', () => {
    const portal = new THREE.Mesh(portalGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), curtain = new THREE.Mesh(curtainGeometry(), portal.material);
    const ray = new THREE.Raycaster();
    for (const x of [-3, 0, 3]) for (const y of [2, 4, 7]) {
      ray.set(new THREE.Vector3(x, y, 10), new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObjects([portal, curtain]).length, `${x},${y}`).toBe(0);
    }
    ray.set(new THREE.Vector3(ARCH.r + 2, 5, 10), new THREE.Vector3(0, 0, -1));
    expect(ray.intersectObject(portal).length).toBeGreaterThan(0);
  });
});

describe('the things', () => {
  it('lie on a table, a bench, a wall or stand as furniture, none is dropped on the floor', () => {
    for (const i of scene.items.filter((k) => !['krug', 'pult'].includes(k.id))) expect(i.at[1] - (scene.spaces.find((s) => s.id === i.space)!.floor ?? 0), i.id).toBeGreaterThan(0.5);
  });
});
