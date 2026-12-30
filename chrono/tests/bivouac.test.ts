import { PerspectiveCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { tarutino1812 as scene } from '../src/data/eras/timemachine/tarutino-1812';
import { inScene } from '../src/field3d/room/people';
import { placeAt, shownAt } from '../src/field3d/room/gait';

const camp = scene.spaces.find(s => s.id === 'bivouac')!;
const pack = scene.items.find(i => i.id === 'ranets')!;

it('keeps the chair and adds a working pack with a source and a separate reconstruction', () => {
  expect(scene.items.find(i => i.id === 'chair')?.space).toBe(camp.id);
  expect(pack).toMatchObject({ shape: 'fili-ranets', space: camp.id, action: { states: 2 } });
  expect(pack.caption.provenance).toContainEqual({ sourceId: 'viskovatov-10', certainty: 'V', citationDetail: 'с. 211' });
  expect(pack.detail?.evidence).toBe('reconstruction');
});

it.each([[1920, 1080], [1366, 768], [390, 844]])('shows the pack and its mark at %i×%i', (w, h) => {
  const camera = new PerspectiveCamera(camp.fov, w! / h!, 0.05, 100);
  camera.position.set(...camp.eye);
  camera.lookAt(...camp.aim);
  camera.updateMatrixWorld();
  const [x, y, z] = pack.at;
  expect(y).toBe(0);
  for (const dx of [-0.18, 0.18]) for (const dz of [-0.18, 0.18]) for (const dy of [0, 0.55]) {
    const p = new Vector3(x + dx, y + dy, z + dz).project(camera);
    expect(Math.abs(p.x)).toBeLessThan(0.95);
    expect(Math.abs(p.y)).toBeLessThan(0.94);
    expect(Math.abs(p.z)).toBeLessThan(1);
  }
});

it('leaves room for the people by the fire to move past the pack', () => {
  const [x, , z] = pack.at;
  for (const person of inScene(scene.id, scene.people!).filter(f => f.space === camp.id)) {
    for (let s = 0; s <= 40; s += 0.25) if (shownAt(person, s) > 0) {
      const p = placeAt(person, s);
      expect(Math.hypot(x - p.x, z - p.z), person.id).toBeGreaterThan(0.65);
    }
  }
});

it('keeps the clearing and every shelter, fire and figure clear of the new growth', () => {
  const sites = scene.groves!.flatMap(g => g.at ?? []).filter(([x]) => x < -40);
  expect(sites.length).toBeGreaterThan(0);
  for (const [x, z] of sites) {
    for (const c of scene.clutter!) for (const [a, b] of c.at) {
      const margin = c.kind === 'shalash' ? 2.4 : c.kind === 'campfire' ? 2 : 0.8;
      expect(Math.hypot(x - a, z - b), [c.kind, x, z, a, b].join(' ')).toBeGreaterThan(margin);
    }
    for (const f of scene.people!) expect(Math.hypot(x - f.at[0], z - f.at[1]), f.id).toBeGreaterThan(1);
  }
});
