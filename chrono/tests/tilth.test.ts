/* Lane L, L-59: a field under one's feet is worked land, not a ruled sheet; the smoke of a camp after dark is lit by its own fires. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { LAND_GLSL } from '../src/field3d/cover';
import { buildSmoke } from '../src/field3d/room/smoke';
import { buildSky } from '../src/field3d/room/atmosphere';

describe('the arable land near by', () => {
  const tilth = LAND_GLSL.slice(LAND_GLSL.indexOf('vec3 tilth('), LAND_GLSL.indexOf('vec3 arable('));
  it('has furrows along its strips, bending, and none in the stubble of hand-sown rye', () => {
    expect(tilth.length).toBeGreaterThan(200);
    expect(LAND_GLSL).not.toMatch(/sin\(st\.along/);
    const phase = /float q = \((.*)\) \/ 0\.3;/.exec(tilth)![1]!;
    expect(phase.startsWith('st.s ')).toBe(true);           /* counted across the strip, so a furrow runs its length */
    expect(phase.match(/n2\(/g)!.length).toBe(2);           /* and wanders */
    const stubble = tilth.slice(tilth.indexOf('} else if (st.use < 2.5)')); expect(stubble).not.toMatch(/floor\(q\)|fract\(q\)/);
  });
  it('melts into its mean before a pixel could shimmer, and stops where a man could not see it', () => {
    expect(tilth).toMatch(/if \(d > 420\.0\) return vec3\(1\.0\)/);
    for (const k of ['clod', 'fine', 'row']) expect(tilth).toMatch(new RegExp(`${k} = 1\\.0 - smoothstep\\([^;]*(span|fwidth\\(q\\))`));
  });
});

describe('a camp after dark', () => {
  it('shows the smoke its fires light, and no brown column over them', () => {
    const smoke = buildSmoke([[0, 0.9, 0]])!, m = smoke.points.material as THREE.ShaderMaterial;
    smoke.light({ top: new THREE.Color(0x101830), horizon: new THREE.Color(0x40282a), sun: new THREE.Vector3(0, -0.14, 1), sunK: 0, day: 0 });
    expect(m.uniforms.uDay!.value).toBe(0);
    expect(m.vertexShader).toMatch(/vA \*= mix\(\.2 \+ \.8 \* exp\(-k \* 7\.\), 1\., uDay\)/);
    /* the shade side of a puff is never darker than the sky behind it at night */
    expect(m.fragmentShader).toMatch(/sky \* mix\(1\.5, \.8, uDay\), sky \* mix\(1\.15, \.42, uDay\)/);
    smoke.dispose();
  });
  it('keeps the light of a sun long gone low on the horizon', () => {
    const sky = buildSky(), text = (sky.mesh.material as THREE.ShaderMaterial).fragmentShader;
    expect(text).toMatch(/gone = 1\. - smoothstep\(-\.13, -\.03, uSun\.y\)/); expect(text).toMatch(/mix\(\.7, \.4, gone\)/);
  });
});
