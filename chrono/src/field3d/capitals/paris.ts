import type { Scene, ShaderMaterial } from 'three';

/** Z-7 · The opening in the block facing the Louvre. The print locates
 * the block, not its yard (de Fer, 1705, data/research/v63/paris_blocks.json).
 * In paris-city1705.png the paving ends at x≈586, z≈−165. The continuation
 * past the shop, its material and wear are a допущение. Use the town's own
 * rounded stones, grain, wetting and distance fade. */
export function parisCourt(scene: Scene): () => void {
  const surfaces = new Map<ShaderMaterial, string>();
  scene.traverse(o => {
    if (!('material' in o)) return;
    const mat = o.material as ShaderMaterial;
    const sample = 'vec3 m = texture(uCity, cuv).rgb;';
    if (!mat?.uniforms?.uCityOn || !mat.fragmentShader.includes(sample) || surfaces.has(mat)) return;
    surfaces.set(mat, mat.fragmentShader);
    mat.fragmentShader = mat.fragmentShader.replace(sample, /* glsl */ `
      ${sample}
      float courtWear = 1.;
      if (abs(p.x-590.) < 41. && abs(p.y+170.) < 23.) {
        // The cart track runs between the wall and the shop. Its other
        // arm meets the last stones of the mapped lane beside the house.
        vec2 court = p - vec2(580.,-173.15);
        vec2 along = vec2(.942,.336);
        float run = dot(court,along);
        float across = dot(court,vec2(-along.y,along.x));
        float crossway = p.x-586.+.32*(p.y+165.);
        float gritEdge = grit*.82+(patchTone-.5)*.52;
        float longWay = smoothstep(-20.,-9.,run)*(1.-smoothstep(21.,40.,run))
                      * (1.-smoothstep(3.4,6.4,abs(across-.37)+gritEdge));
        float sideWay = smoothstep(-5.,0.,across)*(1.-smoothstep(-163.,-155.,p.y))
                      * (1.-smoothstep(2.2,3.46,abs(crossway)+gritEdge));
        float apron = max(longWay,sideWay);
        float wheel = abs(abs(across+.27*(grain.x-.5))-.74);
        float rut = (1.-smoothstep(.045,.22,wheel))*longWay*closeUp;
        float margin = smoothstep(2.3,4.6,abs(across)+gritEdge)*(1.-sideWay);
        m.r = max(m.r, apron*clamp(.95+.16*grit-.19*margin-.075*rut,0.,1.));
        courtWear -= apron*(.17*rut+.12*margin+.18*grit);
      }`)
      .replace('vec3 earth =', 'cob *= courtWear; vec3 earth = courtWear*');
    mat.needsUpdate = true;
  });
  return () => surfaces.forEach((fragment, mat) => {
    mat.fragmentShader = fragment;
    mat.needsUpdate = true;
  });
}
