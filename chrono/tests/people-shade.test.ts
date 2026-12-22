/* The shadows of the people in the 1:1 scenes (field3d/room/shade.ts): the houses' shadow map is kept, given back every frame and
   the people are laid over it — so a man leaves no shadow where he stood a second ago. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Figure } from '../src/types/sandbox';
import { buildPeople } from '../src/field3d/room/people';
import type { ShadeRenderer } from '../src/field3d/room/shade';

const man = (id: string, x: number): Figure => ({ id, space: 'yard', dress: 'rus-man', pose: 'stand', position: [x, 0], turn: 0 } as unknown as Figure);
function stage() {
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 2), people = buildPeople([man('a', 0), man('b', 2)])!;
  sun.castShadow = true;
  scene.add(sun, sun.target, people.mesh);
  const map = new THREE.WebGLRenderTarget(64, 64);
  map.depthTexture = new THREE.DepthTexture(64, 64, THREE.UnsignedIntType);
  const log: string[] = [];
  let target: THREE.WebGLRenderTarget | null = null;
  const name = (t: THREE.Texture | null | undefined): string => (t === sun.shadow.map?.depthTexture ? 'map' : 'kept');
  const renderer: ShadeRenderer = {
    autoClear: true,
    getRenderTarget: () => target,
    setRenderTarget: (t) => { target = t as THREE.WebGLRenderTarget | null; },
    initRenderTarget: () => { log.push('made'); },
    copyTextureToTexture: (a, b) => { log.push(`${name(a)} → ${name(b)}`); },
    render: () => { log.push(`people into ${target === sun.shadow.map ? 'map' : 'the screen'}${renderer.autoClear ? ', cleared' : ''}`); },
  };
  /* three draws the houses' map: it asks for the matrices */
  const houses = (): void => { sun.shadow.map ??= map; sun.shadow.updateMatrices(sun); };
  const frame = (): string[] => { log.length = 0; (people.mesh.onBeforeRender as unknown as (r: ShadeRenderer, s: THREE.Scene) => void)(renderer, scene); return [...log]; };
  return { sun, people, houses, frame, renderer, at: () => target };
}

describe('the shadows of people', () => {
  it('keeps the houses’ map and lays the people over it anew in every frame', () => {
    const s = stage();
    s.houses();
    expect(s.frame()).toEqual(['made', 'map → kept', 'people into map']);
    expect(s.frame()).toEqual(['kept → map', 'people into map']);
    expect(s.at()).toBeNull();
    expect(s.renderer.autoClear).toBe(true);
  });
  it('takes the houses’ map again when the hour or its size changes', () => {
    const s = stage();
    s.houses(); s.frame(); s.frame();
    s.houses();
    expect(s.frame()).toEqual(['map → kept', 'people into map']);
    s.sun.shadow.map = new THREE.WebGLRenderTarget(128, 128);
    s.sun.shadow.map.depthTexture = new THREE.DepthTexture(128, 128, THREE.UnsignedIntType);
    s.houses();
    expect(s.frame()).toEqual(['made', 'map → kept', 'people into map']);
  });
  it('does nothing without a sun, and gives the light back as it was', () => {
    const s = stage();
    expect(s.frame()).toEqual([]);                                   // no map yet
    s.houses(); s.sun.intensity = 0;
    expect(s.frame()).toEqual([]);                                   // night: the spots alone
    s.people.dispose();
    expect(Object.hasOwn(s.sun.shadow, 'updateMatrices')).toBe(false);
  });
  it('puts a spot under every figure, one draw for all', () => {
    const { people } = stage(), laid = people.mesh.children.filter((c) => (c as THREE.Mesh<THREE.InstancedBufferGeometry>).geometry.isInstancedBufferGeometry), spots = laid[0] as THREE.Mesh<THREE.InstancedBufferGeometry>;
    expect(laid.length).toBe(1);
    expect(spots.geometry.instanceCount).toBe(2);
  });
});
