import { expect, it } from 'vitest';
import type { ShaderMaterial } from 'three';
import { Trees } from '../src/field3d/trees';
import { NearTrees } from '../src/field3d/neartrees';

it('shares the spruce foot and coverage at handover, with open whorls even on the two-triangle tree', () => {
  const trees = new Trees({} as never, {} as never, {}), near = new NearTrees(trees, {});
  try {
    const far = trees.mesh.material as ShaderMaterial, close = near.mesh.material as ShaderMaterial;
    expect(trees.mesh.geometry.index!.count).toBe(6);
    expect(far.uniforms.uNear).toBe(close.uniforms.uNear);
    expect(far.alphaToCoverage).toBe(true);
    const foot = close.vertexShader.match(/float spruceFoot\(.+?\}/)![0];
    expect(far.fragmentShader).toContain(foot);
    expect(far.fragmentShader).toContain('lo = spruceFoot(s)');
    expect(far.fragmentShader).toMatch(/lift = y - lo .+clump.+tuft/);
    expect(far.fragmentShader).toMatch(/crown \*= mix.+gap.+needles.+detail/);
  } finally { near.dispose(); trees.dispose(); }
});
