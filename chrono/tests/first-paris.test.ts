import { it, expect } from 'vitest';
import * as THREE from 'three';
import { TERRAIN_FS } from '../src/field3d/ground';
import { buildCapitals } from '../src/field3d/capitals';
import type { Ground } from '../src/field3d/ground';

it('connects the shop to the lane only in the 1812 view and gives the ground shader back intact', () => {
  const scene = new THREE.Scene();
  const geo = new THREE.BufferGeometry();
  const surface = new THREE.ShaderMaterial({ uniforms: { uCityOn: { value: 1 } }, fragmentShader: TERRAIN_FS });
  const unrelated = new THREE.ShaderMaterial({ fragmentShader: TERRAIN_FS });
  scene.add(new THREE.Mesh(geo, surface), new THREE.Mesh(geo, unrelated), new THREE.Mesh(geo, surface));
  const g = { heightAt: () => 0 } as unknown as Ground;
  for (const id of ['paris', 'paris-1812', 'paris']) {
    const town = buildCapitals(scene, g, id);
    if (id === 'paris-1812') {
      expect(surface.fragmentShader.match(/float courtWear/g)).toHaveLength(1);
      expect(surface.fragmentShader).toContain('m.r = max(m.r, apron');
      expect(surface.fragmentShader).toContain('cob *= courtWear');
      expect(surface.fragmentShader).toContain('pavingSample(p)');
    } else expect(surface.fragmentShader).toBe(TERRAIN_FS);
    expect(unrelated.fragmentShader).toBe(TERRAIN_FS);
    town.dispose();
    expect(surface.fragmentShader).toBe(TERRAIN_FS);
  }
  geo.dispose(); surface.dispose(); unrelated.dispose();
});
