import { expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { Resolution, tiers } from '../src/field3d/shared/quality';
import { SunShadow } from '../src/field3d/sunshadow';

it('caps the output of all profiles on Retina and respects low-density displays', () => {
  for (const tier of ['high', 'mid', 'low'] as const) {
    const r = new Resolution(tier, false, false);
    expect(r.ratio(640, 480, 3)).toBe(tiers[tier].ratio);
    expect(r.ratio(640, 480, .9)).toBe(.9);
    expect(r.ratio(3840, 2160, 2) ** 2 * 3840 * 2160).toBeCloseTo(tiers[tier].pixels);
  }
  expect(new Resolution('auto', false, false).tier).toBe('mid');
  expect(new Resolution('auto', true, false).tier).toBe('low');
});

it('ignores a single stall, reduces sustained load, and recovers slowly at 60Hz', () => {
  for (const tier of ['high', 'mid', 'low'] as const) {
    const r = new Resolution(tier, false, false);
    r.sample(90);
    r.sample(16.67);
    expect(r.scale).toBe(1);
    for (let i = 0; i < 40; i++) r.sample(33);
    expect(r.scale).toBe(.6);
    for (let i = 0; i < 119; i++) r.sample(16.67);
    expect(r.scale).toBe(.6);
    expect(r.sample(16.67)).toBe(true);
    for (let i = 0; i < 1200; i++) r.sample(16.67);
    expect(r.scale).toBe(1);
  }
});

it('reuses a stationary shadow pass until the sun, camera footprint or casters change', () => {
  const map = new SunShadow(1024), scene = new THREE.Scene();
  const renderer = { render: vi.fn(), setRenderTarget: vi.fn(), getRenderTarget: () => null, clear() {} };
  const sun = new THREE.Vector3(0, 1, 0), centre = new THREE.Vector3();
  const eye = new THREE.Vector3(7, 2, 3), trees = { value: 400 };
  const uniforms = { uSunShadowK: { value: new THREE.Vector4() }, uSunShadow: { value: null },
    uSunShadowMat: { value: new THREE.Matrix4() }, uEye: { value: eye } };
  const draw = () => map.update(renderer as unknown as THREE.WebGLRenderer, scene, sun, centre, 75, uniforms, 1, trees);
  draw(); draw();
  expect(renderer.render).toHaveBeenCalledTimes(1);
  centre.x += 8; draw();
  sun.set(.1, 1, 0).normalize(); draw();
  map.invalidate(); draw();
  expect(renderer.render).toHaveBeenCalledTimes(4);
  expect(eye.toArray()).toEqual([7, 2, 3]);
  expect(trees.value).toBe(400);
  expect(uniforms.uSunShadow.value).toBe(map.target.depthTexture);
  map.dispose();
});
