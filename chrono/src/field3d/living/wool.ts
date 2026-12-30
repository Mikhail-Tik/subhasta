/* field3d/living/wool.ts — H-54: fulled broadcloth, as a tailor's coat has it: matt, close, with a short nap that takes the light at its edges;
   velvet on the collar. How open to the sky a place lies comes with the net (tools/living/tailor1837.mjs), so the cloth has its own shade in
   the folds and under the lapels. */
import * as THREE from 'three';
/* the skirts: how far each place has swung from where the hips alone would carry it, read between the ribs with an even curve */
const HANG = /* glsl */ `
  attribute vec2 rib; uniform sampler2D uHang;
  vec3 ribAt(float c, float r) { return texelFetch(uHang, ivec2(clamp(c, 0., 31.), clamp(r, 0., 6.)), 0).xyz; }
  vec4 even(float f) { float g = f * f, h = g * f; return vec4(1. - 3. * f + 3. * g - h, 4. - 6. * g + 3. * h, 1. + 3. * f + 3. * g - 3. * h, h) / 6.; }
  vec3 hung(vec2 at) { vec2 p = at * vec2(31., 6.), i = floor(p), f = p - i; vec4 a = even(f.x), b = even(f.y); vec3 s = vec3(0.); for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) s += a[c] * b[r] * ribAt(i.x + float(c - 1), i.y + float(r - 1)); return s * smoothstep(0., .12, at.y); }`;
const HANG_N = /* glsl */ `
  if (rib.x >= 0.) { vec3 du = (hung(rib + vec2(.012, 0.)) - hung(rib - vec2(.012, 0.))) / (.024 * mix(.8, 1.75, rib.y)), dv = (hung(rib + vec2(0., .05)) - hung(rib - vec2(0., .05))) / .05, n = normalize(objectNormal), eu = normalize(cross(n, vec3(0., 1., 0.)) + 1e-5), ev = normalize(cross(eu, n)); if (ev.y > 0.) ev = -ev; if (dot(eu, vec3(0.)) > 1.) eu = -eu;
    float turnU = dot(eu, vec3(position.z, 0., -position.x)) > 0. ? -1. : 1.; objectNormal = normalize(n - eu * turnU * dot(du, n) - ev * dot(dv, n)); }`;
export interface Cloths { velvet?: number; buttons?: number; waistcoat?: number; neckcloth?: number; shirt?: number; trousers?: number; /** the skirts' ribs (skirt.ts) */ hang?: { uHang: { value: THREE.DataTexture } } }
export function woollen(color: number, c: Cloths = {}): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.94, side: THREE.DoubleSide, sheen: 0.55, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0x9aa0ac), 0.35), specularIntensity: 0.35 }), all = [color, c.velvet ?? 0x0d0d10, color, c.buttons ?? 0x121317, c.waistcoat ?? 0x17171b, c.neckcloth ?? 0x0c0c0e, c.shirt ?? 0xd9d4c8, c.trousers ?? 0x55565c].map((x) => new THREE.Color(x));
  m.customProgramCacheKey = () => `living-wool-${c.hang ? 1 : 0}`;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCloth = { value: all }; if (c.hang) Object.assign(sh.uniforms, c.hang);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade, mark; varying float vShade, vMark; varying vec3 vRest0, vRestN0;' + (c.hang ? HANG : '')).replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>' + (c.hang ? HANG_N : '')).replace('#include <skinning_vertex>', '#include <skinning_vertex>' + (c.hang ? '\nif (rib.x >= 0.) transformed += hung(rib);' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade; vMark = mark; vRest0 = position; vRestN0 = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying float vShade, vMark; varying vec3 vRest0, vRestN0; uniform vec3 uCloth[8]; float gH;
      float wh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + 1.), f.x), f.y); }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      vec2 q0 = abs(vRestN0.z) > .6 ? vRest0.xy : abs(vRestN0.y) > .7 ? vRest0.xz : vRest0.zy; float mottled = wn(q0 * 38.) * .5 + wn(q0 * 110.) * .3 + wn(q0 * 420.) * .2; gH = wn(q0 * vec2(900., 1300.)) * .5 + wn(q0 * 420.) * .5;
      int kind = int(vMark + .5); bool silk = kind == 3 || kind == 4 || kind == 5; diffuseColor.rgb = uCloth[kind]; diffuseColor.rgb *= silk || kind == 6 ? 1. : .86 + .28 * mottled; if (silk) gH *= .15;
      /* the seams: down the middle of the back, round from the armhole to the hip buttons, across the waist */
      if (kind == 0) { float back1 = step(vRest0.z, .02) * step(1.07, vRest0.y) * step(vRest0.y, 1.47), t1 = clamp((vRest0.y - 1.075) / .3, 0., 1.), at1 = abs(vRest0.x) - mix(.05, .165, pow(t1, 1.7)), l1 = max(smoothstep(.0022, .0004, abs(vRest0.x)), smoothstep(.0022, .0004, abs(at1)) * step(t1, .999)) * back1; l1 = max(l1, smoothstep(.0024, .0006, abs(vRest0.y - 1.075)) * step(abs(vRest0.x), .17)); diffuseColor.rgb *= 1. - .5 * l1; }
      float open1 = clamp(vShade, 0., 1.); open1 = mix(.16, 1., open1 * open1 * (1.6 - .6 * open1)); if (!gl_FrontFacing) open1 = .12;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (silk) roughnessFactor = kind == 3 ? .5 : .38;')
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
      { vec3 dpx = dFdx(vViewPosition), dpy = dFdy(vViewPosition); float hx = dFdx(gH), hy = dFdy(gH); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 g = sign(det) * (hx * r1 + hy * r2); float px1 = length(dpx) + length(dpy); normal = normalize(abs(det) * normal - .00035 * smoothstep(.003, .0006, px1) * g); }`)
      .replace('#include <lights_fragment_end>', /* glsl */ `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse *= open1; reflectedLight.indirectSpecular *= open1; reflectedLight.directDiffuse *= mix(1., open1, .45); sheenSpecularDirect *= open1; sheenSpecularIndirect *= open1;`);
  };
  return m;
}
/** the same skirts for the light's own look at him: without this he would stand in the shade of a coat that hangs still */
export function shadeOf(hang: { uHang: { value: THREE.DataTexture } }): THREE.MeshDepthMaterial {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'living-wool-depth';
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, hang); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + HANG).replace('#include <skinning_vertex>', '#include <skinning_vertex>\nif (rib.x >= 0.) transformed += hung(rib);'); }; return m;
}
