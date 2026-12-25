/* One sky of clouds for every engine (field3d/shared/clouds.ts, board task L-8). The shader itself is checked by a CPU copy of its two
   rules that a picture would not show at once: the deck drifts with the clock, and the sky costs nothing where it is not seen. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildShafts, buildSky } from '../src/field3d/room/atmosphere';
import { CLOUD_DRIFT, CLOUDS_GLSL } from '../src/field3d/shared/clouds';

describe('the clouds', () => {
  it('are a function of the ray, the sun, the clock and the cover alone', () => {
    expect(CLOUDS_GLSL).toContain('vec3 clouds(vec3 ray, vec3 sun, float time, float cover)');
    expect(CLOUDS_GLSL).not.toMatch(/uniform|varying|gl_FragCoord|cameraPosition/);
    /* every name is the chunk's own, so that it goes into any shader beside other noises */
    const names = [...CLOUDS_GLSL.matchAll(/^(?:float|vec[234]) (\w+)\(/gm)].map((m) => m[1]!);
    expect(names.length).toBe(3);
    for (const n of names) expect(n).toMatch(/^cloud/);
  });
  it('drift as a fresh wind drives them: about ten metres a second at fifteen hundred metres', () => {
    const v = Math.hypot(...CLOUD_DRIFT) * 1500;
    expect(v).toBeGreaterThan(6);
    expect(v).toBeLessThan(14);
  });
  it('move in the scene by its own second', () => {
    const sky = buildSky(), shafts = buildShafts(), u = (sky.mesh.material as THREE.ShaderMaterial).uniforms;
    shafts.tick(12.5);
    expect(u.uTime!.value).toBe(12.5);
    shafts.tick(3);
    expect(u.uTime!.value).toBe(3);
    expect(u.uCover!.value).toBeGreaterThan(0);
    expect(u.uCover!.value).toBeLessThan(1);
    sky.dispose(); shafts.dispose();
  });
  it('close up from about .85: at 1 no point of the deck is left open, below .8 nothing of it changes', () => {
    const m = /even = smoothstep\((\.\d+), (\.\d+), cover\), edge = mix\((\.\d+), (\.\d+), cover\) - (\.\d+) \* even/.exec(CLOUDS_GLSL)!, [from, to, high, low, drop] = m.slice(1).map(Number) as [number, number, number, number, number];
    expect(from).toBeGreaterThan(0.8); expect(to).toBeLessThanOrEqual(0.97); expect(high).toBeGreaterThan(low);
    /* the deck hides wholly from edge + .13 on; the noise that makes it seldom goes under a tenth */
    expect(low - drop + 0.13).toBeLessThan(0.1);
  });
  it('are drawn only where the sky is seen: after the solid things, at the farthest depth', () => {
    const { mesh } = buildSky(), m = mesh.material as THREE.ShaderMaterial;
    expect(mesh.renderOrder).toBeGreaterThan(0);
    expect(m.transparent).toBe(false);
    expect(m.depthTest).toBe(true);
    expect(m.depthWrite).toBe(false);
    expect(m.vertexShader).toContain('gl_Position.z = gl_Position.w');
  });
});
