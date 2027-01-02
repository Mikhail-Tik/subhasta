import * as T from 'three';
import { refraction } from './screen';
import lutUrl from './plates/lut.webp?url&no-inline';

/* The last look: a little light spilt round the brightest places, then Blender's own film curve from a table, then the paper's grain. */
const vertexShader = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export async function film(renderer: T.WebGLRenderer, signal: AbortSignal, drops?: T.Vector4) {
  const r = await fetch(lutUrl, { signal }), lut = new T.Texture(await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }) as unknown as HTMLImageElement);
  lut.flipY = false; lut.minFilter = lut.magFilter = T.LinearFilter; lut.generateMipmaps = false; lut.needsUpdate = true;
  const main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, stencilBuffer: true, depthBuffer: true });
  const small = [4, 4, 16, 16].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>): T.ShaderMaterial => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const take = pass(/* glsl */ `uniform sampler2D map; uniform vec2 px; varying vec2 u;
vec3 g(vec2 o) { vec3 c = min(texture2D(map, u + o * px).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); return c * max(0., l - .75) / (l + .6); }
void main() { gl_FragColor = vec4((g(vec2(-1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1.))) * .25, 1.); }`, { map: { value: null }, px: { value: new T.Vector2() } });
  const blur = pass(/* glsl */ `uniform sampler2D map; uniform vec2 px; varying vec2 u;
void main() { vec3 c = texture2D(map, u).rgb * .204; c += (texture2D(map, u + px * 1.407).rgb + texture2D(map, u - px * 1.407).rgb) * .304; c += (texture2D(map, u + px * 3.294).rgb + texture2D(map, u - px * 3.294).rgb) * .094; gl_FragColor = vec4(c, 1.); }`, { map: { value: null }, px: { value: new T.Vector2() } });
  const last = pass(/* glsl */ `uniform sampler2D map, near, wide, lut; uniform float seed, aspect; varying vec2 u;
vec3 look(vec3 c) {
  c = clamp((log2(max(c, vec3(1e-7)) / .18) + 10.) / 16.5, 0., 1.) * 32.;
  float b = floor(c.b), f = c.b - b; vec2 p = vec2((c.r + .5) / 1089., (c.g + .5) / 33.);
  return mix(texture2D(lut, p + vec2(b * 33. / 1089., 0.)).rgb, texture2D(lut, p + vec2(min(b + 1., 32.) * 33. / 1089., 0.)).rgb, f);
}
${drops ? refraction : ''}
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec3 c = texture2D(map, u).rgb + texture2D(near, u).rgb * .10 + texture2D(wide, u).rgb * .24;
  vec2 q = (u - .5) * vec2(min(aspect, 1.3), 1.); c *= 1.38 * (1. - .34 * smoothstep(.36, .92, length(q)));
  ${drops ? 'c = throughScreen(c);' : ''}
  c = look(c); float g = h(gl_FragCoord.xy + seed * 61.) + h(gl_FragCoord.xy + seed * 61. + 17.) - 1.;
  c += g * (.0085 * (1. - .6 * c.g) + .002);
  gl_FragColor = vec4(c, 1.);
}`, { drops: { value: drops }, map: { value: main.texture }, near: { value: small[0]!.texture }, wide: { value: small[2]!.texture }, lut: { value: lut }, seed: { value: 0 }, aspect: { value: 1 } });
  const run = (m: T.ShaderMaterial, to: T.WebGLRenderTarget | null): void => { quad.material = m; renderer.setRenderTarget(to); renderer.render(scene, camera); };
  return {
    main,
    size(w: number, h: number): void {
      main.setSize(w, h); small.forEach((t, i) => { const k = i < 2 ? 4 : 16; t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }); last.uniforms.aspect!.value = w / h;
    },
    develop(seed: number, spare: number): void {
      const u = take.uniforms, b = blur.uniforms, w = main.width, h = main.height;
      if (spare < 2) {
        u.map!.value = main.texture; u.px!.value.set(1 / w, 1 / h); run(take, small[0]!);
        for (const k of [0, 2]) {
          const s = small[k]!, t = small[k + 1]!;
          if (k) { b.map!.value = small[0]!.texture; b.px!.value.set(1.5 / small[0]!.width, 0); run(blur, s); }
          for (let i = 0; i < (k ? 2 : 1); i++) { b.map!.value = s.texture; b.px!.value.set(1 / s.width, 0); run(blur, t); b.map!.value = t.texture; b.px!.value.set(0, 1 / s.height); run(blur, s); }
        }
      }
      last.uniforms.seed!.value = seed; run(last, null);
    },
    dispose(): void { for (const t of [main, ...small]) t.dispose(); lut.dispose(); for (const m of [take, blur, last]) m.dispose(); quad.geometry.dispose(); },
  };
}
