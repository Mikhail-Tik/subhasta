import { expect, it } from 'vitest';
import { LAND_GLSL } from '../src/field3d/cover';

it('keeps strip and mip derivatives out of the branch for an empty overlay', () => {
  const paint = LAND_GLSL.slice(LAND_GLSL.indexOf('vec3 landPaint('));
  expect(paint).toMatch(/vec3 c = arable\(p, d\);\s*if \(lu\.y > 0\.0\)/);
  expect(paint).toMatch(/float yard = lc_yard\(uv\);\s*if \(lu.w > 0.0\)/);
  expect(paint).toMatch(/woodK = lu.x;\s*if \(woodK == 0.0\) return c;\s*float crowns/);
  expect(paint).toContain('mix(floor_, can, clamp(canopy / 10.0, 0.0, 1.0)), lu.x)');
  expect(LAND_GLSL).toContain('if (g > 0.0 && d < 60.0) turf');
});
