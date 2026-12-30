import { InstancedMesh, PerspectiveCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { buildClutter } from '../src/field3d/room/streets';
import { buildGroves, placeGrove, seasonOf, seedOf } from '../src/field3d/room/nature';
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

it('bounds campfires in patches without changing any of their poses, colours, detail or shadows', () => {
  const fires = scene.clutter!.filter(c => c.kind === 'campfire');
  const single = buildClutter(fires)!, cells = buildClutter(fires, undefined, 80)!;
  const entries = (set: typeof single) => set.group.children.flatMap(child => {
    const m = child as InstancedMesh;
    expect(m.castShadow && m.receiveShadow && m.frustumCulled).toBe(true);
    const positions = m.instanceMatrix.array, colours = m.instanceColor!.array;
    return Array.from({ length: m.count }, (_, i) => {
      const matrix = Array.from(positions.slice(16 * i, 16 * (i + 1)));
      expect(m.boundingSphere!.containsPoint(new Vector3().fromArray(matrix, 12))).toBe(true);
      return matrix.concat(Array.from(colours.slice(3 * i, 3 * (i + 1)))).join(',');
    });
  }).sort();
  try {
    expect(cells.draws).toBeGreaterThan(1);
    expect(cells.draws).toBeLessThan(50);
    expect(cells.triangles).toEqual(single.triangles);
    expect(entries(cells)).toEqual(entries(single));
    const meshes = cells.group.children as InstancedMesh[];
    expect(new Set(meshes.map(m => m.geometry)).size).toBe(1);
    expect(new Set(meshes.map(m => m.material)).size).toBe(1);
    expect(Math.max(...meshes.map(m => m.boundingSphere!.radius))).toBeLessThan(100);
  } finally { cells.dispose(); single.dispose(); }
});

it('keeps every tree at its seeded position with its own autumn colour, apart from the far forest', () => {
  const built = buildGroves(scene.groves!, scene.id, scene)!;
  const autumn = seasonOf(scene.date, scene.lat);
  expect(autumn.season).toBe('autumn');
  const key = (x: number, z: number, k: number) => [x, z, k].map(Math.fround).join(',');
  const expected = scene.groves!.flatMap((g, i) =>
    placeGrove(g, (seedOf(scene.id) + Math.imul(i + 1, 0x9e3779b1)) >>> 0).map(p =>
      key(p.x, p.z, Math.min(1, autumn.k * (0.7 + 0.6 * (0.5 + 0.5 * p.hue))))));
  try {
    const meshes = built.group.children as InstancedMesh[];
    expect(meshes.length).toBeLessThan(36);
    const found = meshes.flatMap(m => {
      expect(m.boundingSphere!.radius).toBeLessThan(200);
      const a = m.instanceMatrix.array, fall = m.geometry.getAttribute('aFall');
      expect(fall.count).toBe(m.count);
      return Array.from({ length: m.count }, (_, i) => key(a[i * 16 + 12]!, a[i * 16 + 14]!, fall.getX(i)));
    });
    expect(found.sort()).toEqual(expected.sort());
    const pines = meshes.filter(m => m.name === 'Деревья: pine');
    expect(new Set(pines.map(m => m.geometry.getAttribute('position'))).size).toBe(1);
    expect(pines.some(m => m.count === 2 && m.boundingSphere!.radius < 20)).toBe(true);
  } finally { built.dispose(); }
});
