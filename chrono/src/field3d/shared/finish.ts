/** Surface responses shared by the physical Paris stage and the measured
 * grounds. The caller supplies its own lighting, scale, clock and uniforms.
 * These modify light only. They do not supply an era's undocumented colours. */
import { Mesh, ShaderMaterial, type Group, type WebGLProgramParametersWithUniforms } from 'three';

export const NOISE_GLSL = /* glsl */ `
  float surfHash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float surfNoise(vec2 p) {
    vec2 a=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(surfHash(a),surfHash(a+vec2(1,0)),f.x),
               mix(surfHash(a+vec2(0,1)),surfHash(a+1.),f.x),f.y);
  }
`;

export const SUN_GLSL = /* glsl */ `
  // The forward-scattering lobe broadens at low sun angles. Its colour
  // comes from the host sky, including the attenuation by smoke and rain.
  vec3 sunlitHaze(vec3 ray, vec3 lightDir, vec3 sunTint, float elevation) {
    float x = clamp(dot(ray, lightDir), 0.0, 1.0);
    float lobe = x*x*x*x;
    float low = 1.0-smoothstep(0.015,0.56,elevation);
    float glow = lobe*(0.042+0.09*low+0.096*lobe*lobe);
    return sunTint*glow*smoothstep(-0.04,0.025,elevation);
  }
`;

export const CHARACTER_GLSL = /* glsl */ `
  // A velvet edge on wool and a narrower, brighter sheen on a horse's
  // coat. View and normal must be in the same space. No extra light pass.
  vec3 fibreFinish(vec3 color, vec3 normalDir, vec3 toEye, float hide) {
    float d = length(toEye);
    float closeUp = 1.0-smoothstep(8.0,55.0,d);
    float edge = 1.0-clamp(abs(dot(normalDir,toEye))/max(0.001,d),0.0,1.0);
    float rim = mix(edge*edge,edge*edge*edge*1.9,hide);
    float luminance = dot(color,vec3(0.25,0.65,0.10));
    vec3 lift = 0.10*color + vec3(0.90,0.96,1.0)*0.34*luminance;
    return color + closeUp*(lift*rim - color*0.035*(1.0-edge));
  }
`;

/** Apply after the motion chunk in an instanced Lambert material. */
export function characterFinish(shader: WebGLProgramParametersWithUniforms, horse: boolean): void {
  shader.fragmentShader = CHARACTER_GLSL + shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `outgoingLight = fibreFinish(outgoingLight, normal, vViewPosition, ${horse ? '1.0' : '0.0'});
     #include <opaque_fragment>`,
  );
}

/** A material adapter for the old renderer. Figure meshes are allocated on
 * demand, so install the clothing response as each shared material arrives.
 * Sprite, ground and shadow passes have no garment channel. */
export function dressFigures(group: Group, parts: { skin: number; cloth: number; hide: number }): void {
  const prepared = new WeakSet<ShaderMaterial>();
  function attach(o: unknown) {
    if (!(o instanceof Mesh) || !(o.material instanceof ShaderMaterial)) return;
    const m = o.material;
    if (prepared.has(m) || !m.fragmentShader.includes('vPart')) return;
    const fog = 'col = inAir(col, vW, d);';
    if (!m.fragmentShader.includes(fog)) return;
    prepared.add(m);
    m.fragmentShader = CHARACTER_GLSL + m.fragmentShader.replace(fog, `
      if (vPart < ${parts.skin - .5} || abs(vPart - ${parts.cloth + .5}) < 1.0)
        col = fibreFinish(col, n, uEye - vW, step(${parts.hide - .5}, vPart));
      ${fog}`);
    m.needsUpdate = true;
  }
  group.children.forEach(attach);
  group.addEventListener('childadded', e => attach(e.child));
}
