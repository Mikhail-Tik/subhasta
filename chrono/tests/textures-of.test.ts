/* D-72: the pictures a field hands to the GPU behind the haze, before its first frame: every map and every texture among a shader's
   uniforms, each once; nothing still loading, and no render target's own texture. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { texturesOf } from '../src/field3d/shared/textures';

describe('the pictures of a scene', () => {
  it('are its materials\' maps and its shaders\' textures, each once, loaded ones only', () => {
    const a = new THREE.DataTexture(new Uint8Array(16), 2, 2), b = new THREE.DataTexture(new Uint8Array(16), 2, 2);
    const loading = new THREE.Texture({ complete: false, width: 0 } as unknown as HTMLImageElement);
    const target = new THREE.WebGLRenderTarget(4, 4);
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ map: a, normalMap: loading })));
    scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.ShaderMaterial({ uniforms: { uA: { value: a }, uB: { value: b }, uT: { value: target.texture }, uList: { value: [b] } } })));
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(), [new THREE.MeshBasicMaterial({ map: b }), new THREE.MeshBasicMaterial()])); scene.add(g);
    const got = texturesOf(scene);
    expect(new Set(got)).toEqual(new Set([a, b]));
    expect(got.length).toBe(2);
  });
});
