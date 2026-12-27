import { expect, it } from 'vitest';
import * as THREE from 'three';
import { Footing } from '../src/field3d/footing';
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
