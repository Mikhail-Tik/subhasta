/* BOARD L-33: the soft light of a 1:1 scene (field3d/room/nooks.ts) — corners and the floor under a table are darker than the open
   floor, a room is lighter at its windows than in its depth, and the same at every visit. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { boxOf, buildNooks, buildVolume, type PaneAt, type Volume } from '../src/field3d/room/nooks';

/* a room 6 × 3 × 8 m, a table in its middle, one window in the wall x = −3 at z = −2 */
const wall = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial());
  m.position.set(x, y + h / 2, z);
  return m;
};
const room = (): THREE.Group => {
  const g = new THREE.Group();
  g.add(wall(6.6, 0.3, 8.6, 0, -0.3, 0), wall(6.6, 0.3, 8.6, 0, 3, 0), wall(0.3, 3, 8.6, 3.15, 0, 0), wall(6, 3, 0.3, 0, 0, 4.15), wall(6, 3, 0.3, 0, 0, -4.15),
    wall(0.3, 1, 8.6, -3.15, 0, 0), wall(0.3, 0.6, 8.6, -3.15, 2.4, 0), wall(0.3, 1.4, 1.6, -3.15, 1, -3.5), wall(0.3, 1.4, 5.6, -3.15, 1, 1.5), wall(1.6, 0.08, 0.9, 0.5, 0.72, 1));
  return g;
};
const pane: PaneAt = { centre: new THREE.Vector3(-3.1, 1.7, -2), out: new THREE.Vector3(-1, 0, 0), along: new THREE.Vector3(0, 0, 1), width: 1.4, height: 1.4 };
const space = { id: 'room', kind: 'interior', bounds: [-2.8, 2.8, -3.8, 3.8], ceiling: 3, eye: [0, 1.6, 0] };
const openAt = (v: Volume, x: number, y: number, z: number): number => {
  const i = [x, y, z].map((c, a) => Math.floor((c - v.lo.getComponent(a)) / v.cell)) as [number, number, number];
  return v.open[i[0] + v.n[0] * (i[1] + v.n[1] * i[2])]! / 255;
};
const dayAt = (v: Volume, x: number, y: number, z: number): THREE.Vector3 => {
  const i = [x, y, z].map((c, a) => Math.round((c - v.lo.getComponent(a)) / v.cell / 3)) as [number, number, number], k = 4 * (i[0] + v.m[0] * (i[1] + v.m[1] * i[2]));
  return new THREE.Vector3(v.day![k], v.day![k + 1], v.day![k + 2]);
};

describe('the shade of a room', () => {
  const v = buildVolume(boxOf(space, space.eye), [room()], [pane]);
  it('leaves the middle of a floor and of a wall open, and darkens an edge, a corner and the floor under a table', () => {
    const floor = openAt(v, -1.2, 0.08, -0.5), edge = openAt(v, 2.82, 0.1, -0.5), corner = openAt(v, 2.82, 0.1, 3.82), under = openAt(v, 0.5, 0.08, 1);
    expect(floor).toBeGreaterThan(0.9);
    expect(openAt(v, 2.82, 1.5, -0.5)).toBeGreaterThan(0.9);
    expect(edge).toBeLessThan(0.75); expect(corner).toBeLessThan(edge - 0.1); expect(under).toBeLessThan(floor - 0.04);
  });
  it('brings the daylight in from the window: more of it near, less in the depth, from its side', () => {
    const near = dayAt(v, -1.8, 1.2, -2), deep = dayAt(v, 2, 1.2, 3);
    expect(near.length()).toBeGreaterThan(3 * deep.length());
    expect(near.x).toBeLessThan(-0.8 * near.length()); expect(deep.length()).toBeGreaterThan(0);
  });
  it('is stopped by what stands between', () => {
    const g = room(); g.add(wall(0.12, 3, 5, -1, 0, -2));
    const w = buildVolume(boxOf(space, space.eye), [g], [pane]);
    expect(dayAt(w, 1.5, 1.2, -2).length()).toBeLessThan(0.4 * dayAt(v, 1.5, 1.2, -2).length());
  });
  it('is the same at every visit', () => {
    const w = buildVolume(boxOf(space, space.eye), [room()], [pane]);
    expect(w.open).toEqual(v.open); expect(w.day).toEqual(v.day);
  });
});

describe('the box of a street', () => {
  it('stays about the first eye, within what the street has', () => {
    const b = boxOf({ id: 's', kind: 'street', bounds: [-200, 40, -30, 30], ceiling: 20 }, [30, 1.6, 0]);
    expect(b.hi[0]).toBeLessThanOrEqual(42.01); expect(b.hi[0] - b.lo[0]).toBeLessThanOrEqual(68.01);
    expect(b.lo[2]).toBe(-32); expect(b.hi[2]).toBe(32);
  });
});

describe('the materials of a scene', () => {
  const program = (m: THREE.MeshStandardMaterial): { uniforms: Record<string, THREE.IUniform>; fragmentShader: string; vertexShader: string } => {
    const shader = { uniforms: {}, vertexShader: '', fragmentShader: '#include <common>\n#include <aomap_fragment>' };
    m.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };
  it('read the shade after their own shader, once; leaves and panes do not', () => {
    const scene = room(), glass = wall(1, 1, 0.02, 0, 1, 0), tree = wall(1, 1, 1, 0, 1, 0), own = new THREE.MeshStandardMaterial();
    (glass.material as THREE.MeshStandardMaterial).transparent = true; tree.userData.soft = true;
    own.onBeforeCompile = (s) => { s.fragmentShader += '\n/* its own */'; }; own.customProgramCacheKey = () => 'own';
    const one = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own), two = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
    scene.add(glass, tree, one, two);
    const nooks = buildNooks(scene, [scene], [space], [pane]), got = program(own);
    expect(got.fragmentShader).toContain('/* its own */'); expect(got.fragmentShader.split('uniform vec4 uNook;').length).toBe(2); expect(own.customProgramCacheKey()).toBe('own|nooks');
    expect(program(glass.material as THREE.MeshStandardMaterial).fragmentShader).not.toContain('uNook'); expect(program(tree.material as THREE.MeshStandardMaterial).fragmentShader).not.toContain('uNook');
    /* by day the panes give, at night they do not; a thing in the hand is drawn without the room's shade */
    nooks.enter('room', 1); expect(got.uniforms.uNook!.value.y).toBe(1); expect(got.uniforms.uNook!.value.z).toBeGreaterThan(1);
    nooks.enter('room', 0); expect(got.uniforms.uNook!.value.y).toBe(0);
    nooks.on(false); expect(got.uniforms.uNook!.value.z).toBe(0); nooks.on(true); expect(got.uniforms.uNook!.value.z).toBeGreaterThan(1);
    nooks.dispose();
  });
});
