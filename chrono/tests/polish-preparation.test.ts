import { expect, it } from 'vitest';
import * as THREE from 'three';
import { Footing } from '../src/field3d/footing';
import { Trees } from '../src/field3d/trees';
import type { Cover } from '../src/field3d/cover';
import type { Ground } from '../src/field3d/ground';
import { Post } from '../src/field3d/post';
import { buildWorks, prepareWorks, type Work } from '../src/field3d/works';

const g = { heightAt: (x: number, z: number) => x / 20 - z / 10 };
const works: Work[] = [
  { x: 0, z: 0, yaw: 0, kind: 'lunette', trace: [{ x: -20, z: 0 }, { x: 20, z: 0 }] },
  { x: 120, z: 0, yaw: 0, kind: 'redoubt' },
];

it('prepares the complete mesh and matching footing between turns, including a closed work', async () => {
  const floor = new Footing(), ref = new Footing(), controller = new AbortController();
  const visits: number[] = [];
  const mesh = await prepareWorks(async () => { visits.push(floor.height(0, 0, 0, 0)); }, controller.signal, g, works, [], null, [], floor);
  const sync = buildWorks(g, works, [], null, [], ref);
  expect(visits[0]).toBe(0);
  expect(visits[1]).toBeGreaterThan(2);
  expect(visits.length).toBeGreaterThanOrEqual(works.length + 1);
  for (const name of Object.keys(sync.attributes)) {
    expect(mesh!.getAttribute(name).array).toEqual(sync.getAttribute(name).array);
  }
  for (let x = -20; x < 150; x++) expect(floor.height(x, 0, 0, 0)).toEqual(ref.height(x, 0, 0, 0));
  mesh!.dispose(); sync.dispose();
});

it('stops before making the next work when the visitor has left', async () => {
  const controller = new AbortController(), floor = new Footing();
  expect(await prepareWorks(async () => controller.abort(), controller.signal, g, works, [], null, [], floor)).toBeNull();
  expect(floor.height(0, 0, 0, 0)).toBe(0);
});

it('warms each post pass in its colour space and restores the shared renderer before waiting', async () => {
  const post = new Post();
  post.raysOn = true;
  const screen = new THREE.WebGLRenderTarget();
  let target = screen;
  const passes = new Set<THREE.Material>();
  const r = {
    getRenderTarget: () => target,
    setRenderTarget: (t: THREE.WebGLRenderTarget) => { target = t; },
    toneMapping: THREE.NoToneMapping,
    compileAsync: async (s: THREE.Scene) => {
      passes.add((s.children[0] as THREE.Mesh).material as THREE.Material);
      expect(r.toneMapping).toBe(target === screen ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping);
    },
  };
  const ready = post.warmPasses(r as unknown as THREE.WebGLRenderer);
  expect(target).toBe(screen);
  expect(r.toneMapping).toBe(THREE.NoToneMapping);
  await ready;
  expect(passes.size).toBe(4);
  post.dispose(); screen.dispose();
});

it('reuses only overlapping woodland, preserving every tree and its order after moving and rewinding', () => {
  const cols = 86, rows = 74, wood = new Float32Array(cols * rows);
  for (let i = 0; i < wood.length; i++) wood[i] = i % 11 ? .85 : 0;
  const empty = new Float32Array(wood.length);
  const cover = { wood, shrub: empty, yard: empty, meadow: empty } as unknown as Cover;
  let checks = 0;
  const terrain = { cols, rows, x0: -850, z0: -730, dx: 20, dz: 20,
    waterAt(x: number, z: number) { checks++; return x + z > 400 ? 1 : 0; } } as unknown as Ground;
  const moving = new Trees(terrain, cover, {}, 320);
  const compare = (x: number, z: number) => {
    const eye = new THREE.Vector3(x, 2, z);
    const fresh = new Trees(terrain, cover, {}, moving.radius);
    checks = 0; moving.update(eye);
    const work = checks;
    checks = 0; fresh.update(eye);
    expect(moving.count).toBe(fresh.count);
    expect(moving.list.subarray(0, moving.count * 4)).toEqual(fresh.list.subarray(0, fresh.count * 4));
    fresh.dispose();
    return { work, full: checks };
  };
  compare(0, 0);
  expect(moving.count).toBeGreaterThan(4096); // also exercises replacing a small instance attribute
  const step = compare(140, 0);
  expect(step.work).toBeGreaterThan(0);
  expect(step.work).toBeLessThan(step.full / 2);
  compare(280, -140);
  compare(980, 140); // partly off the map
  compare(2400, -2400);
  compare(0, 0);
  wood.fill(0);
  moving.setRadius(moving.radius); // re-list after a town adds its gardens
  compare(0, 0);
  expect(moving.count).toBe(0);
  moving.dispose();
});
